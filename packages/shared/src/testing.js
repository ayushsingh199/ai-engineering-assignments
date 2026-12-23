import { existsSync } from "node:fs";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import mongoose from "mongoose";
import { connectDB } from "./mongo.js";

const localMongod = ["/opt/homebrew/bin/mongod", "/usr/local/bin/mongod", "/usr/bin/mongod"].find(existsSync);

/** Start a throwaway MongoDB. Uses an installed mongod if present, else downloads one once. */
export async function startMemoryMongo() {
  if (localMongod) process.env.MONGOMS_SYSTEM_BINARY ??= localMongod;
  process.env.MONGOMS_SYSTEM_BINARY_VERSION_CHECK ??= "false";
  const mongo = await MongoMemoryServer.create({
    // Small journal files: the default reserves hundreds of megabytes per instance.
    // A busy machine can take a while to start it.
    instance: { launchTimeout: 45000, args: ["--wiredTigerCacheSizeGB", "0.25", "--wiredTigerEngineConfigString", "log=(file_max=8MB,prealloc=false)"] },
  });
  const uri = mongo.getUri("course_test");
  try {
    await connectDB(uri);
  } catch (error) {
    await mongo.stop();
    throw error;
  }
  return {
    uri,
    async stop() {
      await mongoose.disconnect();
      await mongo.stop();
    },
  };
}

/** A stand-in chat model: records every input and replies with whatever `respond` returns. */
export function stubLlm(respond = () => "stub reply") {
  const calls = [];
  return {
    calls,
    respond,
    async invoke(messages) {
      calls.push(structuredClone(messages));
      return { text: await this.respond(messages) };
    },
  };
}

/** Serve an app on a free port and return a small JSON client for it. */
export async function serve(app) {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  async function request(method, path, body) {
    const res = await fetch(url + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  }
  return {
    url,
    get: (path) => request("GET", path),
    post: (path, body) => request("POST", path, body),
    patch: (path, body) => request("PATCH", path, body),
    delete: (path) => request("DELETE", path),
    close: () => new Promise((resolve) => { server.close(resolve); server.closeAllConnections(); }),
  };
}
