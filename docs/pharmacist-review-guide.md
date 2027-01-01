# Clarimed — University Pharmacy Partner & Review Guide

**Goal:** Contact at least **3 licensed pharmacists / university pharmacy faculty members**, bring the working 3-medicine prototype, and establish a clinical review partnership before releasing anything to real patients.

---

## 1. Short Outreach Message (Email / LinkedIn / Faculty Office)

**Subject:** Seeking Clinical Review Advisor — Open Patient-Safety Prototype for Hypertension Medicines (Clarimed)

> Dear Prof. / Dr. [Name],
>
> Good day! I am a developer building **Clarimed**, a free, offline-capable web app designed to help Filipino adults with hypertension (and their caregivers) understand their prescribed medicines, spot urgent side-effect warnings, and avoid dangerous misinformation from social media.
>
> Clarimed **does not** diagnose, prescribe, suggest replacement medicines, or use free-form AI to answer medical questions. Every medicine entry, warning, and Filipino translation is stored in plain structured files separate from the code and requires sign-off from a licensed pharmacist before public release.
>
> I already have a working 3-medicine prototype (**Amlodipine**, **Losartan**, and **Losartan + Hydrochlorothiazide**) clearly marked as *Draft — Pending Pharmacist Review*. Would you (or a colleague in your Pharmacy Department) be open to a 15-minute meeting to look at the prototype and discuss whether a faculty advisory or student-supervised review collaboration makes sense?
>
> Thank you very much for your time,  
> [Your Name]  
> [Contact Number / Email]

---

## 2. What to Bring to the Meeting

1. **The live prototype** running on your phone or laptop (demonstrating < 2s load, offline access, English/Filipino toggle, and clear safety disclaimers).
2. **The 3 structured JSON files** in `data/medicines/`:
   - `amlodipine.json`
   - `losartan.json`
   - `losartan-hctz.json`
3. **The sign-off checklist below** so the reviewer can see how lightweight and structured the review process is.

---

## 3. Pharmacist Clinical Review Checklist (Per Medicine Entry)

Before changing `"reviewStatus": "draft"` to `"reviewStatus": "approved"` in a medicine's JSON file, the licensed reviewer checks:

| # | Check | Pass? | Notes |
| :---: | :--- | :---: | :--- |
| 1 | **Generic & PH Brand Names:** Accurate generic name, drug class, combination status, and common local brand names. | [ ] | |
| 2 | **Purpose & How It Works:** Plain-language explanation is clinically accurate and does not promise a cure. | [ ] | |
| 3 | **How to Take (As Prescribed):** Safe general administration guidance; never overrides the patient's specific prescription. | [ ] | |
| 4 | **Urgent / Emergency Warnings:** All red-flag symptoms requiring immediate emergency care are accurate and placed prominently. | [ ] | |
| 5 | **Common Side Effects & When to Call Doctor:** Clear distinction between mild common effects and symptoms needing a doctor visit. | [ ] | |
| 6 | **Food & Mineral Cautions (if applicable):** Clinically accurate for this specific medicine (e.g., potassium caution on Losartan); never recommends unprescribed supplements. | [ ] | |
| 7 | **Myths & Online Fact-Checks:** Accurate, calm, evidence-based responses to common social-media misinformation. | [ ] | |
| 8 | **Filipino / Taglish Translation:** Urgent warnings and cautions preserve exact clinical meaning and sound natural to a Filipino patient. | [ ] | |
| 9 | **Provenance:** Authoritative sources (e.g., Philippine National Formulary, FDA Philippines labeling) and review date recorded. | [ ] | |

### Sign-Off Record (Copy into JSON when approved)
- **Reviewer Full Name:** `___________________________`
- **Credentials & PRC License No.:** `___________________________`
- **Affiliation (University / Practice):** `___________________________`
- **Date Approved (YYYY-MM-DD):** `___________________________`
