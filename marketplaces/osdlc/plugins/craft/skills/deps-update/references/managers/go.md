# Go modules

- **Outdated:** `go list -m -u all`.
- **Advisories:** `govulncheck ./...`, which is a separate install.
- **Release date:** `Time` in `go list -m -json <module>@<version>`.
- **Update, inside the range:** `go get <module>@<version>`, then `go mod tidy`.
- **Update, past the range:** a new major version is a new import path, so every import changes.
- **Lock check:** `go mod tidy -diff`, then `go build ./...`.
- **Age setting:** none. Check the date of every version that the diff of `go.mod` adds.
- **Traps:** none known.
