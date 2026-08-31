---
title: 深入 V8：从字节码到 JIT 优化
date: 2026-08-13
category: 前端
tags: [V8, 性能, JavaScript]
excerpt: 一段 JavaScript 是如何被解析、编译、再优化成机器码的？从 Ignition 到 TurboFan 的完整链路。
mins: 15 min
---

现代 JavaScript 引擎不再只是「逐行解释」。以 Chrome 的 V8 为例，一段代码大致会经历 **解析 → 字节码 → 即时编译（JIT）** 三个阶段。

## 从源码到字节码

V8 先通过解析器（parser）把源码变成 AST，再由解释器 **Ignition** 生成字节码并执行。字节码比源码更紧凑，也能快速启动。

```js
function add(a, b) {
  return a + b;
}
```

## 热点与优化

当某个函数被频繁调用，V8 会把它标记为「热点」，交给优化编译器 **TurboFan** 编译成高度优化的机器码。这里的关键是**隐藏类（hidden class）**与**内联缓存（inline cache）**：保持对象结构稳定，能让优化始终命中。

> 实践建议：避免频繁改变对象形状，尽量在构造函数里一次性初始化所有字段。

## 退优化（Deoptimization）

如果运行时的类型假设被打破（例如 `a + b` 从数字变成字符串），V8 会「退优化」回字节码，重新执行。这并不致命，但频繁退优化会抵消 JIT 带来的收益。
