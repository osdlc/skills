# Where to search

## Settings

**Owners.** `--owners` counts as the user naming them. The queries serve steps 3–5.

![[owner-search]]

**First-party and preferred libraries.** Read all of these, and note which file each name came from:

1. `libraries:` in the project's `sdlc.yaml`, when it is there:

   ```yaml
   libraries:
     owners: [github.com/acme]   # whose repositories to search
     first_party:                # searched first
       - npm:@acme/*
       - cargo:acme-*
     preferred:                  # outside libraries already chosen, by job
       - for: dates
         use: npm:date-fns
     guide: docs/LIBRARIES.md    # the reasons, in prose
   ```

   Never add the key yourself: what a project prefers is the user's call.
2. The agent guide (`AGENTS.md`, `CLAUDE.md`), and any library roster, standard or decision it names.
3. Without either, the first-party packages are those the owners publish: the scopes and prefixes
   that the repository's own manifests use, and the packages in the owners' repositories.

A preferred library wins over a public one that does the same job. When a first-party library also
does it, take the first-party one and say so.

## Libraries

1. Read a list of the packages before searching, since a description often names the need in other
   words: the roster when there is one, else the manifests in the repositories that publish them. Open
   only the candidates. A registry's search can return nothing for a scope that has packages.
2. For a hit, read its README and exported API at the published version (`npm view <name> version`,
   `cargo info <name>`, or the registry's own command). Code on the default branch may not be released.
3. Look through the library's open issues and pull requests for the missing part.
4. For a private registry, use the one that the project's package manager config names. Never print
   its tokens.

## Repositories

1. List the owners' repositories.
2. Run the code query with the one or two most distinctive strings for each need, and with more only
   when those are ambiguous.
3. Read each hit at its source. Record the repository, the path and the commit.
4. Where code search is silent or unavailable, read the file tree of the repositories whose name or
   description fits: `gh api 'repos/<owner>/<repo>/git/trees/HEAD?recursive=1' --jq '.tree[].path'`.
5. When a repository is refused, do not look for a way around it. List it under "Could not read", with
   the path of any search hit in it that the user should open.
