# Demo job data

The complete LinkedIn dataset lives directly under `data/`: `postings.csv`,
`jobs/`, `companies/`, and `mappings/`. All files are committed to the
repository, with `data/postings.csv` (~493 MiB) tracked via **Git LFS**
(`.gitattributes`). The old synthetic jobs and empty items folder under
`infra/data/` have been removed. The data is not automatically loaded into the
API, frontend, or Azure.

## Contents

Downloaded the complete original Kaggle **version 13** on **2026-12-06**.
The CSVs are stored without filtering, sampling, joins, or other changes.
The downloaded ZIP was removed after extraction to avoid storing a second copy.

| File | Data rows |
| --- | ---: |
| `postings.csv` | 123,849 |
| `companies/companies.csv` | 24,473 |
| `companies/company_industries.csv` | 24,375 |
| `companies/company_specialities.csv` | 169,387 |
| `companies/employee_counts.csv` | 35,787 |
| `jobs/benefits.csv` | 67,943 |
| `jobs/job_industries.csv` | 164,808 |
| `jobs/job_skills.csv` | 213,768 |
| `jobs/salaries.csv` | 40,785 |
| `mappings/industries.csv` | 422 |
| `mappings/skills.csv` | 35 |

`postings.csv` has 31 columns, including job IDs, titles, descriptions, companies,
locations, salaries, work types, experience levels, and application links.
The extracted files total 556,502,912 bytes (about 531 MiB). The original ZIP is
166,472,808 bytes, with SHA-256:

```text
4890ecccfdbd6b7ec0e57af6012cae2e960ba74c10702f5957be365469acc7a4
```

## Working with Git LFS

`data/postings.csv` exceeds GitHub's 100 MiB regular file limit and is tracked
with Git LFS. If your checkout contains a small LFS pointer instead of the CSV
content, install Git LFS and fetch the file:

```powershell
git lfs install
git lfs pull
```

The original bundle includes company, skill, industry, benefit, and salary tables;
the mirror's sample CSV and trained model files are not needed for this demo.

## Source and license

- Original: [LinkedIn Job Postings (2023 - 2024)](https://www.kaggle.com/datasets/arshkon/linkedin-job-postings)
  by Kaggle contributor `arshkon`.
- Mirror: [MichaelYitzchak/LinkedInJobPostings](https://huggingface.co/datasets/MichaelYitzchak/LinkedInJobPostings).
- Original dataset license:
  [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/).
  The mirror labels its repository MIT; that does not replace the original
  dataset's attribution and share-alike requirements.

These are historical 2023-2024 postings, not a live vacancy feed. Application
links may be expired. The dataset's license is separate from this repository's
code license. Retain attribution and the license link when sharing data, and
distribute adaptations under CC BY-SA 4.0. Other rights, including privacy rights,
may still apply.
