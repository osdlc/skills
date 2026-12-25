# Launch marketing method

Nine deliverables in three waves. A deliverable starts when its inputs are approved. Each one ends
with the owner's review.

## Plan

| Wave | Deliverable    | File                | Inputs                                                 | Gates                        |
| ---- | -------------- | ------------------- | ------------------------------------------------------ | ---------------------------- |
| 1    | `name`         | `name.md`           | none                                                   | Every public post            |
| 1    | `questions`    | `post-questions.md` | none                                                   | `voice`, `posts`             |
| 1    | `advantages`   | `advantages.md`     | none                                                   | Every claim anywhere         |
| 1    | `channels`     | `channels.md`       | none                                                   | `posts`, the order of launch |
| 2    | `voice`        | `voice.md`          | `questions`, `advantages`                              | `slides`, `posts`, the site  |
| 2    | `comparison`   | `comparison.md`     | `questions`, `advantages`                              | `site-outline`               |
| 3    | `site-outline` | `site-outline.md`   | `advantages`, `comparison`                             | Building the site            |
| 3    | `slides`       | `slides.md`         | `advantages`, `voice`                                  | Talks and demos              |
| 3    | `posts`        | `posts.md`          | `name`, `questions`, `advantages`, `channels`, `voice` | The first posts              |

Every deliverable shares one out-of-scope line: publishing anything. Drafts stay private.

## name

Goal: the name is settled before any public post. A rename after posts go out loses their history.

Draft:

1. Check the name where the product will live: the package registries it ships to (npm, PyPI,
   crates.io, and so on), GitHub users, orgs and repositories with the name, the domains, and the
   social handles for the chosen channels.
2. Search for products in the same space with the same name, with recent ones first. Record each
   with its link, what it does and how active it is.
3. Search the trademark registers: USPTO (TSDR), EUIPO, UKIPO. For each mark found, record the
   serial, the class, the status and the goods, read from the filing.
4. When the collisions are real, shortlist two or three coined alternatives and run steps 1 and 3
   for each.
5. Write a recommendation, with what was not checked, and the cost of renaming later (every place
   the name appears today).

Acceptance criteria:

- The name is recorded as decided, with the date.
- If renamed, the package name, the repository name and the handles are claimed.
- If renamed, no draft uses the old name as the product name.

The check is not legal advice. When a register shows a live mark in a related class, recommend a
trademark attorney's clearance search before the first public post.

## questions

Goal: posts built from the owner's own answers sound like the owner.

Draft: start from the template's question set. Add questions the product raises: features in
progress, a paid or hosted service, named competitors. Remove ones that do not apply.

Acceptance criteria:

- Each question has an answer or is marked dropped.
- The answers name the lead topic (the one use the first posts lead with) and the call to action.

## advantages

Goal: the posts and the site claim only points the owner agrees with and that are true today.

Draft:

1. Collect points from the owner's own words first, then propose more from the code, the README and
   the docs.
2. Give each point its source (a file, a command, a page) and a status: shipped, in progress, or
   planned. Check each shipped point against the default branch by reading or running it.
3. Correct a point that is not true, and say what was wrong with it.
4. Write one sentence that states the problem the product solves, for the owner to agree.

Acceptance criteria:

- Every row has keep or drop from the owner in its Decision column.
- Every kept shipped point is checked against the default branch.
- The problem sentence is written under **Agreed sentence**, and the owner has marked it agreed.

## channels

Goal: a wide, private survey of where the audience gathers, before the wider launch.

Draft:

1. List communities, forums, newsletters, curators, podcasts and video creators for the audience.
2. For each, record the audience and its size (with its source), the self-promotion rules, the
   account-age or karma needs, the best format, and a source link with the date read. Read the rules
   from the channel's own pages. A rule you could not read is **unread**, with the reason (for
   example, the site blocks scripted reads).
3. Propose a launch order after the first channels, and the communities to join now to build
   history.

Acceptance criteria:

- At least 20 channels, or every one found when the owner agrees that is enough, each with its rules
  and a source link.
- A proposed order after the first channels.
- The file is in a private place; nothing was posted, joined or sent.

## voice

Goal: the posts, the site and the README read as one project.

Draft:

1. Read the answers on tone, banned words and who speaks in `post-questions.md`.
2. Settle who speaks in posts and who speaks on the site. A named person is trusted more in
   communities; an organization with no history reads as a company with nobody behind it.
3. Start from the template's default rules. Add the owner's banned words and tone references.
4. Give every rule at least one do and don't pair, written about this product. A Do example claims
   only kept, shipped rows of `advantages.md`.

Acceptance criteria:

- The guide names who speaks in posts and who speaks on the site.
- Every rule has at least one do and don't example.
- The owner has approved the guide.

## comparison

Goal: an honest table of how the product compares, which the site and the posts can cite.

Draft:

1. Pick the alternatives: what people use today (often a general tool) and the direct competitors.
   Use the owner's answer on naming competitors.
2. Pick the needs, as rows a reader cares about. Include hosting or sharing, security, and where
   data goes, when they apply.
3. Fill each cell from the competitor's own docs, dated. Say where another tool is better.
4. Mark every cell for this product that is not shipped "in progress". State this product's security
   limits plainly.

Acceptance criteria:

- The table covers the needs the owner chose, including hosting, sharing and security when they
  apply.
- Every unshipped cell for this product says "in progress".
- No cell promises an unreleased paid or hosted service is free.
- This product's security cells state its limits.

## site-outline

Goal: a site people can link to, outlined section by section before it is built.

Draft: give each section its purpose, its content and where the content comes from (a kept
advantage, a comparison row, a demo). List the open items: the host, a static build or plain HTML,
what the demo shows.

Acceptance criteria:

- Each section names its content and where it comes from.
- The open items are decided.
- The owner has approved the outline.

## slides

Goal: slide bullets for talks and demos.

Draft: the problem, what the product is, how it works, what it does, why it is built the way it is,
install, and status. Apply the voice guide.

Acceptance criteria:

- Each slide has a title and at most four bullets.
- Every claim on a slide is a kept, shipped row in `advantages.md`.

## posts

Goal: the first posts, in the owner's voice, for the first channels.

Draft:

1. Read the answers in `post-questions.md`, the approved `voice.md`, the kept rows in
   `advantages.md` and each target channel's rules in `channels.md`.
2. Draft one post per first channel. Fit the channel's rules and format. Lead with a clip or
   screenshot, then what it does, then the limits, then the call to action the owner chose.
3. Leave `[owner: …]` slots where the post needs the owner's own words.
4. Have the owner mark the lines that do not sound like them, and revise.

Acceptance criteria:

- One draft per first channel.
- Every claim in the drafts is a kept, shipped row in `advantages.md`.
- No draft uses a phrase from the Don't column or the Avoid list in `voice.md`.
- The name is decided.
- The owner has approved every draft.
