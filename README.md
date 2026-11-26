# React Grade Calculator - Jenkins CI/CD

A small React grade calculator used to demonstrate branch-based Jenkins CI, SonarQube analysis, versioned artifacts, Docker deployment, and failure recovery.

## Required repository files

- React application in `src/`
- Tests in `src/App.test.jsx`
- `package.json` and `package-lock.json`
- `Jenkinsfile` for Multibranch CI
- `CD.Jenkinsfile` for parameterized deployment
- `Dockerfile` and `nginx.conf`
- `sonar-project.properties`
- This setup guide

## Run locally

```bash
npm ci
npm run dev
npm test
npm run test:coverage
npm run build
```

Open the Vite URL printed in the terminal. The app accepts a score from 0 to 100 and displays a letter grade.

The LCOV report is written to `coverage/lcov.info`.

## Git branches

Create and push the required branches:

```bash
git checkout -b develop
git push -u origin develop

git checkout -b feature/grade-calculator
git push -u origin feature/grade-calculator

git checkout main
```

Keep `main` as the stable branch. Do not commit `node_modules`, `coverage`, `dist`, secrets, or access tokens.

## Jenkins Multibranch CI

1. Install Docker, Node.js, npm, Git, and a Jenkins Sonar Scanner installation on the Jenkins agent.
2. In Jenkins, install `Pipeline`, `Git`, `Copy Artifact`, and `SonarQube Scanner` plugins.
3. Configure a Jenkins SonarQube server named exactly `SonarQube` under **Manage Jenkins > System**.
4. Configure a Sonar scanner installation under **Manage Jenkins > Tools**.
5. Create a **Multibranch Pipeline** for this repository.
6. Enable discovery of branches and configure webhook or SCM polling.
7. Set the Jenkinsfile path to `Jenkinsfile`.
8. Scan the Multibranch Pipeline.

Branch behavior:

| Branch | CI stages |
|---|---|
| `feature/<name>` | Checkout, install/test, and coverage |
| `develop` | Checkout, install/test, coverage, and build |
| `main` | Checkout, install/test, coverage, Sonar analysis, quality gate, build, and archive |

Main archives `react-app-<CI_BUILD_NUMBER>.tar.gz`. The archive contains `dist/`, `Dockerfile`, and `nginx.conf`, but not `node_modules`.

## SonarQube

Configure a Sonar project named `Jenkinsrepo` and a quality gate with an **Overall Code Coverage** condition of at least 80%. Sonar imports `coverage/lcov.info` through `sonar-project.properties`.

After the first main build, review the Sonar dashboard, gate status, coverage, and at least one reported issue. This project excludes test and entry-point files from coverage analysis.

The Jenkins job fails and skips build/archive stages if the quality gate aborts the pipeline.

## Jenkins CD pipeline

1. Create a second Pipeline job for `CD.Jenkinsfile`.
2. In Jenkins, set **Definition** to **Pipeline script from SCM** and point it to this repository.
3. Set the Jenkinsfile path to `CD.Jenkinsfile`.
4. Jenkins must be able to run Docker. The agent user needs Docker access.
5. Give the CD job permission to copy artifacts from the Multibranch main branch job.
6. Run the job with:
   - `CI_BUILD_NUMBER`: the main-branch CI build number
   - `ENVIRONMENT`: `DEV`, `TEST`, `ACC`, or `PROD`

The CD job retrieves, extracts, and Docker-builds the selected archived artifact. It does not run `npm run build`. Ports are fixed per environment:

| Environment | Host port | Container |
|---|---|---|
| DEV | 8081 | `react-app-dev` |
| TEST | 8082 | `react-app-test` |
| ACC | 8083 | `react-app-acc` |
| PROD | 8084 | `react-app-prod` |

## Dependency audit

Run:

```bash
npm audit
```

Record the result for the final submission. Do not deliberately add a vulnerable dependency. If npm reports findings, explain the affected package and remediation, or state that no vulnerabilities were reported.

## Failure and recovery demonstration

One acceptable evidence path is a failed test:

1. Add or temporarily change a test assertion so it fails.
2. Push to a branch and show Jenkins stop in the Install and Test stage.
3. Restore the correct assertion.
4. Push again and show the passing rerun.

An alternative is to lower/trigger the Sonar quality gate and demonstrate that build and archive stages are skipped, followed by a passing rerun.