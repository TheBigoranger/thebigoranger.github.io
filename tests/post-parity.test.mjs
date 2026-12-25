import assert from "node:assert/strict";
import test from "node:test";
import { comparePosts } from "./helpers/post-parity.mjs";

const english = String.raw`---
title: "A post"
date: 2025-05-09 14:35:46
tags: ["Control", "LMI"]
excerpt: "An excerpt."
---

## Continuous- and discrete-time

A **note** on $x$ and $y$, see $\eqref{main}$ and [the docs](https://example.com/docs).

$$
K^* = y
\label{main}
$$

## Inequality

- Read the [project](/project/grid-lmia).
- Call ${"`P*A`"}.

## Inequality

<details open>
<summary>Proof from <var>Ax</var></summary>

It holds.

</details>

${"```matlab"}
x = 1 * 2;
${"```"}
`;

const chinese = String.raw`---
title: "一篇文章"
date: 2025-05-09 14:35:46
tags: ["控制", "LMI"]
excerpt: "摘要。"
---

## 连续时间与离散时间 {#continuous--and-discrete-time}

关于 $y$ 和 $x$ 的**说明**，见[文档](https://example.com/docs)与 $\eqref{main}$。

$$
K^* = y
\label{main}
$$

## 不等式 {#inequality}

- 阅读[项目](/zh/project/grid-lmia)。
- 调用 ${"`P*A`"}。

## 不等式 {#inequality-1}

<details open>
<summary>由 <var>Ax</var> 证明</summary>

结论成立。

</details>

${"```matlab"}
x = 1 * 2;
${"```"}
`;

test("a faithful translation has no problems", async () => {
  assert.deepEqual(await comparePosts(english, chinese), []);
});

test("the words inside \\text{} of a formula may be translated", async () => {
  const formula = (words) => `K^* = y\n\\quad\\text{${words}}`;
  const [en, zh] = [[english, "is stable"], [chinese, "是稳定的"]].map(([post, words]) =>
    post.replace("K^* = y", () => formula(words)),
  );
  assert.deepEqual(await comparePosts(en, zh), []);
  const renamed = zh.replace("\\text{", "\\textbf{");
  assert.match((await comparePosts(en, renamed)).join(), /display math/);
});

for (const [name, from, to, problem] of [
  ["display equation changed", "K^* = y\n", "K^* = z\n", /display math.*= z/s],
  ["inline math missing", " $x$ ", " ", /inline math.*"x"/],
  ["equation reference changed", "\\eqref{main}", "\\eqref{other}", /inline math.*eqref\{other\}/],
  ["code block changed", "x = 1 * 2;", "x = 2;", /code block.*x = 2;/s],
  ["inline code changed", "`P*A`", "`pdmat`", /inline code.*pdmat/],
  ["external URL changed", "example.com/docs", "example.com/doc", /link.*example\.com\/doc"/],
  ["internal link not localized", "/zh/project/", "/project/", /link.*"\/zh\/project\/grid-lmia"/],
  ["heading id missing", " {#inequality}", "", /heading.*#inequality"/],
  ["heading id different", "{#inequality-1}", "{#inequality-2}", /heading.*#inequality-1"/],
  ["heading depth changed", "## 不等式 {#inequality}", "### 不等式 {#inequality}", /heading.*h3#inequality"/],
  ["details no longer open", "<details open>", "<details>", /HTML tag.*<details>/],
  ["HTML tag missing", "<var>Ax</var>", "Ax", /HTML tag.*<var>/],
  ["date changed", "2025-05-09", "2025-05-10", /date/],
  ["tag count changed", '["控制", "LMI"]', '["控制"]', /tags/],
  ["line break between Chinese characters", "结论成立", "结论\n成立", /line break.*结论/],
  ["line break inside bold text", "**说明**", "**说\n明**", /line break.*说/],
  ["bold that does not render", "**说明**，见", "**注意：**这里，见", /asterisk.*注意/],
  ["title not translated", "一篇文章", "A post", /title/],
  ["excerpt not translated", "摘要。", "An excerpt.", /excerpt/],
]) {
  test(`reports: ${name}`, async () => {
    const changed = chinese.replace(from, to);
    assert.notEqual(changed, chinese, "the variant must differ");
    const problems = await comparePosts(english, changed);
    assert.ok(problems.some((item) => problem.test(item)), JSON.stringify(problems));
  });
}
