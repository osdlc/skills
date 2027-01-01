The owners are the code-host accounts the user controls: the ones the user names, else the ones the
project's agent guide names, else the owner part of `origin` (`acme` in `github.com/acme/app`).

Run a query once per name and owner, with a name of several words in double quotes. Use `user:` in place of `org:` for a personal account.

- **Issues:** `gh api -X GET search/issues -f q='<name> org:<owner> is:open is:issue' -f per_page=100`,
  then again with `is:pr`. The endpoint refuses a query with neither.
- **Code:** `gh api -X GET search/code -f q='<text> org:<owner>' -f per_page=100`.
- **Repositories:** `gh api -X GET search/repositories -f q='org:<owner> archived:false' -f per_page=100`.
  It leaves out forks.

Code search reads default branches only, allows a few queries a minute, and misses repositories that
it has not indexed or the login cannot read. Zero hits prove nothing until the same query finds a
string you know is there.
