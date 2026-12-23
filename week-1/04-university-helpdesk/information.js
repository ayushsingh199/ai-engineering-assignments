// Fictional university data from the assignment.
export const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." },
];

const stem = (word) => word.toLowerCase().replace(/s$/, "");

/**
 * Find policies whose topic matches a word in the request, ignoring case, spacing,
 * plurals and short forms ("Exams" -> "examination").
 */
export function lookupInformation(topic, data = universityInformation) {
  const words = topic.split(/[^a-zA-Z]+/).map(stem).filter((word) => word.length >= 3);
  const matches = data.filter((entry) => {
    const key = stem(entry.topic);
    return words.some((word) => key.startsWith(word) || word.startsWith(key));
  });
  return matches.length
    ? { found: true, results: matches }
    : { found: false, message: `No university information about "${topic}".`, availableTopics: data.map((d) => d.topic) };
}
