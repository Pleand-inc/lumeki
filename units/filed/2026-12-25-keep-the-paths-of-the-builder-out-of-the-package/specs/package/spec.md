## ADDED Requirements

### Requirement: The package does not name the folders of who built it

No file of the package, the compiled parser among them, SHALL hold the path of the home folder of the user who ran the build, of the folder in which cargo keeps the crates that it loads, or of the checkout of the repository that was built.

#### Scenario: The folders of who built the package

- **WHEN** the package is built, packed and installed, and each of its files is read as bytes
- **THEN** none of them holds the path of the home folder of the user who ran the build, of the folder of cargo or of the checkout
