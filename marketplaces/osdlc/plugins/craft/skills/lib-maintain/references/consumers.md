# Updating consumers

A consumer is a package or app in one of the owners' repositories that depends on the library.
Update each one the change reaches without waiting to be asked.

1. A consumer inside the library's workspace changes in the library's PR when it must change with
   it, so every call site moves at once.
2. A consumer in another repository gets one PR in that repository, covering every package there.
3. In each PR, move the dependency to the new version, migrate every call site to the new or
   changed API, delete local copies and wrappers the library now covers, and run that
   repository's gates.
4. When the version a consumer needs is not published yet, open its PR as a draft that names what
   it waits on, and list it as blocked in the hand-back. Do not publish to unblock it.
5. Change no consumer outside the owners. List one that a breaking change reaches in the
   hand-back, and do the same for an owners' repository you cannot write to.
