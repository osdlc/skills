Modules and packages are how a codebase reuses work. Two failures cost the
most: code that hand-rolls what an existing package already provides, and
code with a clear second use that stays buried where it was written. The
opposite failure is just as real: a shared package created for one caller.
By default, co-locate first and promote when a second consumer appears, and
keep each module's public surface small. Where the project's instruction files
or standards place code differently, follow them.
