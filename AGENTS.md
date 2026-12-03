# Test evidence

For each project and intentional test run, use a dedicated `test-output/` directory with a date, time, timezone, and suite name. Give each test a stable subdirectory with separate `input/` and `output/` folders. Record the test ID, seed where applicable, exact inputs, observed outputs, status, and errors. Keep a run summary with the revision, environment, test target, and totals. Identify mocked responses and the source of generated output explicitly.

Use synthetic data for shared evidence. Keep credentials, personal information, and confidential case material out of the repository and published reports.

For Legal Luminaire's 300-journey browser suite, build the frontend and run `python scripts/test_persona_matrix.py --release-matrix` with Playwright Chromium installed. The suite writes one case input, one result, and one browser-exported brief per successful journey.
