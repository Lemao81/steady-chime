# C# Code Style

- Structure tests with the Arrange-Act-Assert pattern, marking each section with an `// Arrange`, `// Act` or `// Assert` comment.
- Create collections with collection expressions wherever a target type exists, spreading LINQ chains: `return [.. items.Select(Map)];` rather than `return items.Select(Map).ToList();`.
- End multiline lists with a trailing comma: initializers, collection expressions, enum members, `switch` expression arms.
