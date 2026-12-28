import type { Issue } from "./types";
// Keep raw guest diagnostics available for inspection without making them the main instruction.
export function explain(text: string) {
  if (/redefinition|redeclar|duplicate parameter|already been declared|重复命名/i.test(text))
    return "有两个部分重名，这次创作没能运行。";
  if (
    /is not defined|cannot (?:read|set)|not a function|undefined is not|is undefined|is null/i.test(text)
  )
    return "运行时找不到需要的对象或动作。";
  if (
    /(?:syntaxerror|unexpected token|expecting |unexpected end|invalid (?:property|token))/i.test(text)
  )
    return "这段创作里有一处写法不能运行。";
  if (/too large|budget exceeded|too many|out of memory/i.test(text))
    return "作品超过了本机能处理的复杂度。";
  if (/(?:Scene error|invalid material|missing positions|no visible meshes|无效的三维数据)/i.test(text))
    return "造型缺少能显示的部件。";
  if (/(?:interrupted|timed out|timeout)/i.test(text)) return "本次计算超时。";
  if (/\b(?:error|exception|referenceerror|typeerror):/i.test(text)) return "这段创作在运行时中断了。";
  return text;
}
export function notice(issue: Issue) {
  if (issue.kind === "law") return "「" + issue.name + "」运行出错，已暂停这条法则。";
  if (issue.kind === "art")
    return "「" + issue.name + "」" + (issue.frame ? "的动画暂停了。" : "暂时无法显示。");
  const reason = explain(issue.error);
  return reason.length > 78 ? "创作未完成，已保存草稿。" : reason;
}
