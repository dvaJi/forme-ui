/**
 * A small syntax highlighter: enough to make code an agent writes readable,
 * small enough to read in one sitting, and no dependency.
 *
 * Each language is a list of rules tried in order at every position; the first
 * that matches wins and the text it covers becomes one token. The whole source
 * is scanned at once rather than line by line, so a block comment or a template
 * string that spans lines is one token, and only then is the result cut into
 * lines. An unterminated comment or string runs to the end, which is what a
 * half-streamed file looks like.
 *
 * For a grammar-accurate highlighter, swap this file for Shiki and keep the
 * same `Token[][]` shape.
 */

export type CodeLanguage = "ts" | "tsx" | "js" | "jsx" | "json" | "css" | "bash" | "html" | "text";

export type TokenKind =
  | "keyword"
  | "string"
  | "number"
  | "comment"
  | "function"
  | "type"
  | "tag"
  | "property"
  | "plain";

export interface Token {
  kind: TokenKind;
  text: string;
}

type Rule = [TokenKind, RegExp];

const STRING = /"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\[\s\S]|[^`\\])*`?/;
const NUMBER = /\b(?:0x[\da-f]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?)\b/i;

const JS_KEYWORDS =
  /\b(?:const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|import|from|export|default|as|async|await|try|catch|finally|throw|typeof|instanceof|in|of|interface|type|enum|implements|public|private|protected|readonly|static|void|null|undefined|true|false|this|yield|satisfies|keyof|declare)\b/;

const script: Rule[] = [
  ["comment", /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/],
  ["string", STRING],
  // A JSX tag name: `<` or `</` where an expression starts, so `useState<number>`
  // stays a generic.
  ["tag", /(?<=(?:^|[\s({}=>?:,&|[])<\/?)[A-Za-z][\w.]*/],
  ["keyword", JS_KEYWORDS],
  ["number", NUMBER],
  ["function", /\b[a-zA-Z_$][\w$]*(?=\s*(?:<[^<>()]*>)?\()/],
  ["type", /\b[A-Z][\w$]*\b/],
  ["property", /(?<=\.)[a-zA-Z_$][\w$]*/],
];

const RULES: Record<CodeLanguage, Rule[]> = {
  ts: script,
  tsx: script,
  js: script,
  jsx: script,
  json: [
    ["property", /"(?:\\.|[^"\\\n])*"(?=\s*:)/],
    ["string", /"(?:\\.|[^"\\\n])*"?/],
    ["number", /-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/i],
    ["keyword", /\b(?:true|false|null)\b/],
  ],
  css: [
    ["comment", /\/\*[\s\S]*?(?:\*\/|$)/],
    ["string", STRING],
    ["keyword", /@[\w-]+|!important/],
    ["property", /--?[a-z][\w-]*(?=\s*:)|\b[a-z-]+(?=\s*:(?!:))/],
    ["number", /#[\da-f]{3,8}\b|-?\d*\.?\d+(?:%|[a-z]+)?/i],
    ["function", /\b[\w-]+(?=\()/],
    ["tag", /[.#]?[a-zA-Z][\w-]*(?=[^{};]*\{)/],
  ],
  bash: [
    ["comment", /(?<=^|\s)#[^\n]*/],
    ["string", /"(?:\\.|[^"\\])*"?|'[^']*'?/],
    ["type", /\$\{?[\w@#?$!*-]+\}?/],
    ["property", /(?<=\s)--?[\w-]+/],
    // The command: the first word of a line, or after a pipe or a separator.
    ["keyword", /\b(?:if|then|else|fi|for|in|do|done|while|case|esac|export|function)\b/],
    ["function", /(?<=^|[|;&]\s*|\n\s*)[a-zA-Z_][\w.-]*/],
  ],
  html: [
    ["comment", /<!--[\s\S]*?(?:-->|$)/],
    ["string", /"[^"]*"?|'[^']*'?/],
    ["tag", /(?<=<\/?)[a-zA-Z][\w-]*/],
    ["property", /\b[a-zA-Z-:@]+(?==)/],
  ],
  text: [],
};

const compiled = new Map<CodeLanguage, RegExp>();

/** One regex per language, a named-less alternation where the group index is the rule. */
function pattern(language: CodeLanguage) {
  let regex = compiled.get(language);
  if (!regex) {
    const rules = RULES[language];
    const source = rules.map(([, rule]) => `(${rule.source})`).join("|");
    // No `m` flag: `$` must mean the end of the source, so an unterminated
    // comment runs to the end rather than stopping at its first line break.
    regex = new RegExp(source || "(?!)", "g");
    compiled.set(language, regex);
  }
  return regex;
}

/** Splits code into lines of tokens. Joining every token's text gives the code back. */
export function highlight(code: string, language: CodeLanguage = "text"): Token[][] {
  const rules = RULES[language];
  const regex = pattern(language);
  const flat: Token[] = [];
  let last = 0;

  regex.lastIndex = 0;
  for (let match = regex.exec(code); match; match = regex.exec(code)) {
    if (match[0] === "") {
      regex.lastIndex += 1;
      continue;
    }
    if (match.index > last) flat.push({ kind: "plain", text: code.slice(last, match.index) });
    const rule = match.slice(1).findIndex((group) => group !== undefined);
    flat.push({ kind: rules[rule]?.[0] ?? "plain", text: match[0] });
    last = match.index + match[0].length;
  }
  if (last < code.length) flat.push({ kind: "plain", text: code.slice(last) });

  const lines: Token[][] = [[]];
  for (const token of flat) {
    const parts = token.text.split("\n");
    parts.forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) lines[lines.length - 1]!.push({ kind: token.kind, text: part });
    });
  }
  return lines;
}

/** The class for a token, from the `--syntax-*` tokens in the foundation. */
export const TOKEN_CLASS: Record<TokenKind, string | undefined> = {
  keyword: "text-syntax-keyword",
  string: "text-syntax-string",
  number: "text-syntax-number",
  comment: "text-syntax-comment italic",
  function: "text-syntax-function",
  type: "text-syntax-type",
  tag: "text-syntax-tag",
  property: "text-syntax-property",
  plain: undefined,
};
