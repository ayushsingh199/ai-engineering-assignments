const REMOVED = "[link removed: not in search results]";
const normalise = (url) => url.replace(/\/+$/, "").toLowerCase();

/** Strip punctuation and unbalanced closing brackets that prose or Markdown adds after a URL. */
function trimUrl(raw) {
  let url = raw;
  while (/[.,;:!?*_]$/.test(url) || (url.endsWith(")") && url.split(")").length > url.split("(").length)) {
    url = url.slice(0, -1);
  }
  return url;
}

/** URLs that Tavily actually returned during this agent run. */
export function retrievedUrls(messages) {
  const urls = [];
  for (const message of messages) {
    if (message.type !== "tool" || message.name !== "tavily_search") continue;
    try {
      const { results = [] } = JSON.parse(message.text);
      urls.push(...results.map((result) => result.url).filter(Boolean));
    } catch {
      // A tool error message is plain text and contains no evidence.
    }
  }
  return urls;
}

/** Remove any link the model wrote that search did not return. */
export function removeUnretrievedLinks(text, messages) {
  const allowed = new Set(retrievedUrls(messages).map(normalise));
  return text.replace(/https?:\/\/[^\s\]>"'`]+/g, (raw) => {
    const url = trimUrl(raw);
    return allowed.has(normalise(url)) ? raw : REMOVED + raw.slice(url.length);
  });
}
