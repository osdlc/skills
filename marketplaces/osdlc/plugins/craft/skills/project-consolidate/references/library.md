# When the scope is a library

A library here is a package that others depend on. Its twins are the same library in another
language.

## Contents

- **Find it:** what step 1 records.
- **Gather more:** the sources that only a library has.
- **Twins:** how to keep them at parity.
- **Consumers:** the PRs of step 11.
- **Plan:** what to add to the area's plan.
- **Test environment:** a setup that covers these steps.

## Find it

Record the package's folder, registry name, current and published versions, and its twins, from the
repository's family registry or the sibling language folder.

## Gather more

- Open issues and PRs in each owner's other repositories, once per name:
  `gh api -X GET search/issues -f q='<name> org:<owner> is:open is:issue' -f per_page=100`, then
  again with `is:pr`. The endpoint refuses a query with neither. Use `user:` in place of `org:` for a
  personal account.
- Parity: what one twin exports that another lacks, the family's conformance result, and docs that
  say the twins differ. A list of gaps is enough; /[[conformance-survey]] is the full audit.
- Consumers: `gh api -X GET search/code -f q='<name> org:<owner>' -f per_page=100`, then the
  manifests that depend on it, and the consumers in the library's own workspace. For each: the
  repository, the path, the version it pins, what it uses, and local copies or wrappers of library
  code.
- A first public release is out of scope: /[[lib-publish-ready]] audits it.

A parity gap and a broken or blocked consumer are `must` items.

## Twins

A change to one twin lands in each of the others in the same PR, even where a twin has no callers,
with a shared conformance case when the family has a suite. Write a difference that the languages
force in both READMEs.

## Consumers

Update each consumer the change reaches, without waiting to be asked.

1. A consumer inside the library's workspace changes in the library's PR when it must change with
   it, so every call site moves at once.
2. A consumer in another repository gets one PR in that repository, covering every package there.
3. In each PR, move the dependency to the new version, migrate every call site to the new or
   changed API, delete local copies and wrappers the library now covers, and run that
   repository's checks.
4. When the version a consumer needs is not published yet, open its PR as a draft that names what
   it waits on, and list it as blocked in the hand-back. Do not publish to unblock it.
5. Change no consumer outside the owners. List one that a breaking change reaches in the
   hand-back, and do the same for an owners' repository you cannot write to.

## Plan

Add under the plan's title:
`Package: <registry name> <version>, published <version>. Twins: <folders, or none>. Owners searched: <owners>.`

Add before the proposed PRs:

```markdown
## Consumers
| Repository | Path | Pins | Uses | Needs |
|---|---|---|---|---|
```

## Test environment

A library repository that holds a TypeScript package and its Rust twin, and a consumer repository.
Plant a function that only one twin exports, and a consumer pinned to an old version with a local
wrapper that the library now provides. Expect the function as a must, the consumer with its pin, one
PR that adds the function to the other twin, and one consumer PR that drops the wrapper.
