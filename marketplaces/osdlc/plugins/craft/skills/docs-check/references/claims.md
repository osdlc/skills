# Claims worth checking, and how

Check what a reader would act on. Skip opinions, goals, anything marked as planned, and statements
about earlier versions ("`--old` is now `--new`"). Edit nothing while checking, and run commands
only on a scratch copy.

- **Commands and flags:** the command exists and takes those flags. Read its parser or run its
  `--help`. Run the documented command itself only when it is safe: nothing that publishes, deletes,
  deploys or spends money, and nothing outside a scratch directory.
- **Paths and links:** the file, folder or anchor exists. For external links, say that they were not
  checked, or check them once.
- **Names:** the function, option, environment variable, event or endpoint exists with that spelling
  and is public.
- **Values:** defaults, limits, versions and supported platforms match the code, the manifest or the
  CI jobs.
- **Counts and lists:** "the three modes", a feature table, a list of packages. Count them.
- **Examples:** the code sample uses the current signature, and its output is what the code prints.
  Run it in a scratch directory when it is safe.
- **Behaviour:** "retries twice", "never overwrites". Find the code that does it, or a test that
  shows it.
- **Install and setup steps:** they match the manifests, scripts and CI jobs, in the stated order.
  Read them; do not run them without the user's yes, because they use the network and run project
  code.

A claim that you cannot settle from the code is reported as not checked, never as correct.
