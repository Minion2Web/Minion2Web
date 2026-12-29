## Summary

Describe the change and why it is needed.

## Scope Checklist

- [ ] Core isolation preserved (`src/core/` does not import any UI framework)
- [ ] Only `bun.lock` is used (no `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, or `bun.lockb`)
- [ ] Native HTML attributes, refs, and `className` forwarding preserved
- [ ] Unit, component, and accessibility tests updated
- [ ] `bun run lint`, `bun run typecheck`, `bun run test`, and `bun run package:check` pass
- [ ] Relevant documentation in `context/` updated
- [ ] Changeset added for user-facing package changes
