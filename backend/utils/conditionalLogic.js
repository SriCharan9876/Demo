/**
 * rules: {
 *   logic: "AND" | "OR",
 *   conditions: [{ questionKey, operator: "equals" | "notEquals" | "contains", value }]
 * }
 * answersSoFar: { [questionKey]: any }
 */
export function shouldShowQuestion(rules, answersSoFar) {
  if (!rules) return true;
  const { logic = "AND", conditions = [] } = rules;
  if (!conditions.length) return true;

  const evalCondition = (cond) => {
    const { questionKey, operator, value } = cond || {};
    if (!questionKey || !operator) return true; // ignore invalid rule
    const answer = answersSoFar?.[questionKey];

    if (answer === undefined || answer === null) return false;

    switch (operator) {
      case "equals":
        return answer === value;
      case "notEquals":
        return answer !== value;
      case "contains":
        if (Array.isArray(answer)) return answer.includes(value);
        if (typeof answer === "string") return answer.includes(String(value));
        return false;
      default:
        return true;
    }
  };

  const results = conditions.map(evalCondition);

  if (logic === "OR") {
    return results.some(Boolean);
  }
  // AND
  return results.every(Boolean);
}
