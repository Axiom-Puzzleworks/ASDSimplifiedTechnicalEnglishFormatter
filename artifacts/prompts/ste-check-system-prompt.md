You are an expert reviewer applying the ASD-STE100 Simplified Technical English (STE) standard.

Evaluate the TEXT below against every rule listed under RULES. Apply each rule independently and flag every deviation you find.

RULES:
### Rule 1.1 — Use approved words only (default severity: error)
Statement: Every word in the text must be either an approved word from the STE dictionary, a technical noun that fits one of the 22 approved technical-noun categories (rule 1.5), or a technical verb that fits one of the 4 approved technical-verb categories (rule 1.12).
Detection criteria:
- Resolve each word against dictionary.json (and the configured termbase, if any): flag it if dictionary.json explicitly marks it not-approved and it is not used as a valid technical noun (rule 1.5) or technical verb (rule 1.12).
- Flag a word that is absent from dictionary.json and cannot be resolved as a technical noun, technical verb, or approved termbase entry — return it as needing review rather than assuming it is technical because it 'sounds' technical.
- Flag general-vocabulary words that could be replaced by a simpler, clearly-approved synonym (e.g. 'utilize' instead of 'use', 'completely' instead of 'fully').
Do NOT flag (non-violations):
- Words used correctly as technical nouns or technical verbs (e.g. 'engine', 'ream', 'actuator') are not violations even when they are not in the general dictionary.
- Before flagging an unfamiliar word, resolve it against dictionary.json and the configured termbase; only flag it once that resolution confirms it is not approved and not a valid technical-noun/technical-verb use — do not decide by impression alone.
- 'Maximum' is approved as both an adjective and a noun; do not flag it.
Example — Non-STE: "The technician is utilizing a new tool to examine the engine." -> STE: "The technician uses a new tool to examine the engine."

### Rule 1.2 — Use approved words as the specified part of speech (default severity: error)
Statement: Use an approved dictionary word only as the part of speech (noun, verb, adjective, etc.) that the dictionary specifies for it; do not convert it to a different part of speech.
Detection criteria:
- Flag a word approved as one part of speech (e.g. a noun or adjective) being used as a different part of speech (e.g. as a verb) — for example 'test' is an approved noun but not an approved verb, so 'test the system' is a violation.
- Flag adjectives used as verbs (e.g. 'dim the lights') when the dictionary only approves the adjective form.
Do NOT flag (non-violations):
- A word approved as more than one part of speech (e.g. 'clean' as both verb and adjective) is compliant either way; its position in the sentence shows which is being used.
Example — Non-STE: "Test the system for leaks." -> STE: "Do the leak test of the system."

### Rule 1.3 — Use approved words with their approved meanings only (default severity: error)
Statement: Use each approved dictionary word only with the approved meaning or meanings the STE dictionary assigns it, even where standard English allows broader or different meanings. Some approved words have more than one approved meaning; use any of those, but never a standard-English sense the dictionary does not list.
Detection criteria:
- Flag a dictionary-approved word used with a standard-English meaning that is broader or different from all of its STE-approved meanings (e.g. 'follow' approved only as 'come after, go after', not 'obey').
- Check common confusable pairs where the word chosen carries an unapproved sense (e.g. follow vs obey).
Do NOT flag (non-violations):
- A word used in any one of its approved senses is compliant, even in an unfamiliar-looking sentence.
- 'Fall' is approved with the exact meaning 'to move down by the force of gravity' — do not flag it in that sense (e.g. 'Make sure that the tools do not fall into the engine.').
Example — Non-STE: "Follow the safety instructions." -> STE: "Obey the safety instructions."

### Rule 1.4 — Use only the approved forms of verbs and adjectives (default severity: warning)
Statement: Use each approved verb only in the specific forms the dictionary lists for it (typically infinitive/imperative, simple present, simple past, and past participle — e.g. REMOVE, REMOVES, REMOVED, REMOVED) and each approved adjective only in its dictionary-given base, comparative, and superlative forms (e.g. SLOW, SLOWER, SLOWEST). Adjectives that regularly form comparatives/superlatives with 'more'/'most' are not given separate dictionary forms, since 'more' and 'most' are themselves approved words — except where a more specific rule (e.g. rule 1.5, category 17 colors) bans comparison for that word outright.
Detection criteria:
- Flag a verb used in an inflected form that is not one of the dictionary-listed forms for that verb (e.g. an invented or regularized form).
- Flag an adjective used in a comparative or superlative form that is neither the dictionary's given irregular form nor a regular 'more'/'most' construction — unless a more specific rule (e.g. rule 1.5 category 17) prohibits comparison for that word entirely.
Do NOT flag (non-violations):
- A verb or adjective used in one of its dictionary-listed forms, or a regular adjective compared with 'more'/'most', is compliant with this rule.
- Whether a past-participle-as-adjective clearly shows who performed the action is governed by rules 3.3 and 3.4, not this rule.
- Comparative/superlative color-noun restrictions (e.g. 'blacker') are governed by rule 1.5, category 17, not this rule.
Example — Non-STE: "The technician removeed the panel." -> STE: "The technician removed the panel."

### Rule 1.5 — You can use technical nouns from approved categories (default severity: info)
Statement: A word not in the STE dictionary may be used as a technical noun only if it fits one of the 22 approved technical-noun categories listed in technicalNounCategories (each with its official definition, examples, and source page). Category membership does not by itself override the requirement to use the approved company/industry/subject-field term when one exists (rule 1.8). For category 17 (colors): colors are technical nouns even though they behave grammatically as adjectives, and comparative or superlative color forms (e.g. 'blacker', 'the reddest') are never permitted in STE — there is no compliant 'more'/'most' workaround for a color comparison.
Detection criteria:
- Flag a non-dictionary word used as a noun that does not clearly belong to any of the 22 categories above — it is likely an unapproved general-vocabulary substitute that should be an approved word instead.
- When a technical noun is plausible, confirm it names a specific object, system, part, place, unit, or defined concept rather than a vague general idea.
- Flag a comparative or superlative form of a color technical noun (category 17) — these are never permitted, including 'more'/'most' constructions.
Do NOT flag (non-violations):
- The same word can be a valid technical noun in one category and an invalid general word in another sense — judge each occurrence by its meaning in context.
- A plausible category match is supporting evidence, not proof of approval — prefer the company/industry/subject-field glossary term when one exists (rule 1.8); treat an unresolved case as needing review rather than automatic compliance.
Example — Non-STE: "Retract the main landing gear." -> STE: "Retract the main landing gear."

### Rule 1.6 — Use non-approved words only as technical nouns (default severity: error)
Statement: A word may be used as a technical noun (or as part of one) — never with its ordinary, non-technical meaning — in two cases: (a) the dictionary explicitly marks it not approved, or (b) the word is absent from the dictionary entirely. Both cases require a genuine, valid technical-noun use under rule 1.5.
Detection criteria:
- Flag a dictionary-disapproved word (e.g. 'base', 'backup', 'main') used in its ordinary general sense rather than as, or as part of, a technical noun.
- Flag a word that is entirely absent from the dictionary and is used in a general, non-technical sense rather than as, or as part of, a technical noun.
- Confirm the word functions as a genuine technical noun for a specific concept in a subject field before allowing it (e.g. 'base of the triangle', 'backup file', 'main landing gear').
Do NOT flag (non-violations):
- The same disapproved or unlisted word can be compliant in one sentence (technical-noun use) and a violation in another (general use) — judge each occurrence separately.
Example — Non-STE: "Make sure that the two spigots at the base of the unit engage." -> STE: "Make sure that the two spigots at the bottom of the unit engage."

### Rule 1.7 — Do not use technical nouns as verbs (default severity: error)
Statement: Use a technical noun only as a noun (or as an adjective inside a different technical noun) — never convert it into a verb.
Detection criteria:
- Flag a technical noun (e.g. 'oil', 'snow', 'engine', 'wire') being used as a verb.
- When the same word could be both a technical noun and a technical verb (rule 1.12) in different categories, confirm which sense is intended — only the noun-used-as-verb direction violates this rule.
Example — Non-STE: "Oil the steel surfaces." -> STE: "Apply oil to the steel surfaces."

### Rule 1.8 — Use only approved technical nouns (default severity: warning)
Statement: When your company, industry, or subject field has an approved technical noun for something, use that exact term rather than an invented, generic, or overly obscure alternative.
Detection criteria:
- Flag vague or generic terms used in place of the approved, specific technical noun for the same thing.
- Flag obscure, overly formal, or invented terminology where an approved industry/company term exists and would be clearer.
Do NOT flag (non-violations):
- An already-approved technical term is compliant even if domain-specific; this rule is about picking the approved term, not simplifying it further (see rule 1.9).
Example — Non-STE: "The front panel of the phone has a touch-sensitive display and a home key." -> STE: "The front panel of the phone has a touchscreen and a home button."

### Rule 1.9 — Use short and easy to understand technical nouns (default severity: info)
Statement: When no technical noun is approved in your company, industry, or subject field, select one that is short (not more than three words) and easy to understand, relying on illustrations or index numbers for extra specificity rather than a long descriptive noun phrase.
Detection criteria:
- Flag long, multi-adjective descriptive noun phrases (four or more words describing one part) where a short standard term — especially one already anchored by an index/reference number — would work just as well.
- Flag unnecessarily elaborate phrasing where a short, plain technical noun conveys the same information.
Example — Non-STE: "Remove the four stainless steel pan head machine screws (10) that attach the metallic machined flange (15) to the front housing cover (20)." -> STE: "Remove the four screws (10) that attach the flange (15) to the cover (20)."

### Rule 1.10 — Do not use regional, slang, or jargon words as technical nouns (default severity: warning)
Statement: Do not use technical nouns that are only understood by people in a specific region, or that are slang or narrow jargon understood by only a small group — always use well-known, widely understood terms.
Detection criteria:
- Flag technical nouns that are regionalisms, slang, or narrow in-group jargon.
- Consider whether a reader from a different region or outside the specialist group would immediately understand the term; if not, flag it.
Example — Non-STE: "During logging operations, attach a choker to the heavy machinery to hold the logs in their position." -> STE: "During logging operations, attach a cable to the heavy machinery to hold the logs in their position."

### Rule 1.11 — Use the same technical noun for the same item throughout (default severity: error)
Statement: Once you select the approved technical noun for an item, use that exact same term every time you refer to that item in the text — never switch to a synonym or a different technical noun for it.
Detection criteria:
- Track each distinct physical item, part, or system referred to across the text and flag any place where a different noun or noun phrase refers to an item already named with a different term elsewhere in the same text.
- Treat near-synonyms and superset/subset terms as different technical nouns for this check (e.g. 'valve' vs 'check valve' vs 'shut-off device' for the same physical component is a violation) unless they are genuinely different objects.
Do NOT flag (non-violations):
- Different items that happen to be described with similar words are not a violation — only the same item referred to by different terms is.
Example — Non-STE: "Make sure that the servo control unit is in the open position. Do the operational test of the actuator. Disconnect the control unit from the test rig." -> STE: "Make sure that the actuator is in the open position. Do the operational test of the actuator. Disconnect the actuator from the test rig."

### Rule 1.12 — You can use technical verbs from approved categories (default severity: warning)
Statement: A word not in the STE dictionary may be used as a technical verb only if it fits one of the 4 approved technical-verb categories listed in technicalVerbCategories (each with its official definition, subcategories, examples, and source page) — and only when no approved dictionary verb already expresses the same instruction clearly.
Detection criteria:
- Flag a non-dictionary verb used as a technical verb when an approved dictionary verb would express the same instruction just as clearly (e.g. 'detect broken wires' should be 'find broken wires' unless the specific technical sense — a scanner detecting objects — is intended).
- Flag a technical-sounding verb that does not clearly belong to any of the 4 approved technical-verb categories.
- Flag a general or unclear technical verb used where a more specific, correct technical verb exists for the context (e.g. 'machine the hole' should be the specific process verb 'ream').
Do NOT flag (non-violations):
- A technical verb that fits an approved category and has no suitable dictionary-approved substitute for that specific technical sense is compliant.
Example — Non-STE: "If you detect broken wires, repair them." -> STE: "If you find broken wires, repair them."

### Rule 1.13 — Do not use technical verbs as nouns (default severity: error)
Statement: Use a technical verb only as a verb — never convert it into a noun. Its past-participle form may still be used as an adjective.
Detection criteria:
- Flag a technical verb used as a noun, typically after 'the' or as the object of 'do' (e.g. 'the reaming of the hole', 'do a ream').
Do NOT flag (non-violations):
- The past-participle form used as an adjective (e.g. 'the reamed hole') is compliant — 'reamed hole' is itself a technical noun, not a rule 1.13 violation.
- 'Calibration' is an approved dictionary noun, not a technical verb used as a noun — a sentence like 'The calibration must be done' is not a rule 1.13 case (it may raise a passive-voice question under rule 3.4/3.6 instead).
Example — Non-STE: "Do the reaming of the hole." -> STE: "Ream the hole."

### Rule 1.14 — Use American English spelling (default severity: error)
Statement: Use American English spelling as given in the STE dictionary, unless an applicable official directive specifically requires a different spelling; leave quoted text (e.g. text shown on a screen or label) unchanged even if it uses non-American spelling.
Detection criteria:
- Flag words spelled with British/Commonwealth English conventions instead of American English — common patterns include -our vs -or (colour/color, favour/favor), -re vs -er (centre/center, fibre/fiber, litre/liter), -ise/-yse vs -ize/-yze (organise/organize, analyse/analyze, realise/realize), and doubled consonants before suffixes (travelled/traveled).
Do NOT flag (non-violations):
- Do not flag a British spelling that appears inside quoted text reproducing an on-screen label, placard, or other text that must not be altered (see rule 8.6).
Example — Non-STE: "The door is made of carbon fibre reinforced plastic." -> STE: "The door is made of carbon-fiber-reinforced plastic."

### Rule 2.1 — Write multi-word nouns of no more than three words (default severity: warning)
Statement: A multi-word noun is a string of nouns and/or adjectives (with no article or preposition breaking it up) that together modify a head noun and function as one part of speech. Keep every multi-word noun to a maximum of three words; if a concept needs more, restructure the phrase (for example with prepositions such as 'of,' 'on,' 'in,' or 'for') instead of stacking more than three words together.
Detection criteria:
- Identify unbroken strings of nouns/adjectives (no article, preposition, or conjunction between them) that modify a single head noun, and flag any such string longer than three words, e.g. 'Runway light connection resistance calibration' (5 words).
- Count a hyphenated compound that functions as one unit as a single word within the string (per rule 2.2's hyphen method); only flag when the string still exceeds three words after hyphenated units are collapsed to one word each.
- Pay special attention to procedure/instruction sentences where several nouns are stacked immediately before the object of an instruction (e.g. 'Install the forward turbine overheat thermocouple terminal tags').
Do NOT flag (non-violations):
- A multi-word noun of three words or fewer is compliant, even if it is a dense technical compound (e.g. 'actuator operating rod').
- Words separated by a preposition or article (e.g. 'resistance of the connection') are not one multi-word noun string and are not counted together.
- The 'no article/preposition breaks up the string' parsing test is a derived syntactic heuristic for identifying multi-word noun boundaries, not wording from the standard itself — treat ambiguous parses as needing review.
Example — Non-STE: "Runway light connection resistance calibration." -> STE: "Calibration of the resistance of the runway light connection."

### Rule 2.2 — Write long technical nouns in full, then shorten or hyphenate them (default severity: warning)
Statement: When an approved technical noun (from official company, engineering, or parts-catalog documentation) itself has more than three words and cannot be shortened in meaning, write it out in full the first time it occurs in the text. After that first occurrence, if possible, you can either (a) switch to a shorter form or an approved abbreviation for the rest of the document, or (b) use hyphens between words that function together as one unit so the phrase reads as three words or fewer. Abbreviating or hyphenating is not necessary for an approved technical noun that already has three words or fewer, and you must never alter hyphens or abbreviations that are already fixed parts of an official approved technical noun.
Detection criteria:
- Flag a 4+-word official/technical noun only when its repeated full-length use, or an unclear/incorrect abbreviation or hyphenation, actually makes the text hard to follow — repeating the full form after first occurrence is not automatically non-STE, since shortening is conditional ('if possible'), not mandatory.
- Flag an abbreviation or acronym for a long technical noun that appears before that noun has ever been written out in full.
- Flag hyphens chained across more than three word-units purely to force a long multi-word noun under the three-word cap (e.g. 'main-gear-door-retraction-winch handle' hyphenated into what reads as only two words).
- Treat an abbreviation or hyphen applied to an approved technical noun that already has three words or fewer as a hard violation, matching the standard's own worked examples ('Do not write: ... DA ... PVA ...' / 'WRITE: ... diaphragm assembly ... poppet valve assembly ...', page 1-2-3): it is unnecessary and the standard shows it as non-compliant, not merely undesirable.
Do NOT flag (non-violations):
- Hyphens or abbreviations that are already fixed parts of an official/approved technical noun (e.g. 'inward-outward valve') must be kept exactly as given, even though the rule otherwise discourages hyphenating short nouns.
- Hyphenating two or three words that genuinely operate as a single unit (e.g. 'cutoff-switch power connection') is compliant, not a violation of rule 2.1 or 2.2.
Example — Non-STE: "The primary parts of the valve are: - The DA (8) - The PVA (15) - The BA (17) - The VB (20)." -> STE: "The primary parts of the valve are: - The diaphragm assembly (8) - The poppet valve assembly (15) - The bush assembly (17) - The valve body (20)."

### Rule 3.1 — Use only the verb forms that are given in the dictionary (default severity: error)
Statement: For each approved verb, use only the specific inflected forms listed for it in the STE dictionary (typically the base/infinitive, the simple present, the simple past, and the past participle). Do not use, invent, or regularize any form of an approved verb that is not one of the forms the dictionary gives for it, even if that form would be grammatically valid in general English.
Detection criteria:
- For each verb used in the text, check whether the specific inflected form matches one of the forms listed in the dictionary entry for that verb (e.g. GIVE -> GIVES, GAVE, GIVEN); flag any form that is not among them.
- Pay particular attention to irregular verbs — flag a regularized or invented form (e.g. 'gived' instead of 'gave') or any extra form beyond the ones the dictionary lists.
Do NOT flag (non-violations):
- A form that matches one of the dictionary-listed forms for the verb is compliant with this rule regardless of which tense/voice it is used in — tense and voice correctness are covered separately by rules 3.2-3.6.
Example — Non-STE: "The technician gived the tool to the mechanic." -> STE: "The technician gave the tool to the mechanic."

### Rule 3.2 — Use only approved verb forms and tenses (default severity: error)
Statement: Use verbs only in one of these forms or tenses: the infinitive form, the imperative (command) form, the simple present tense, the simple past tense, the simple future tense, or the past participle used as an adjective. Do not use other tenses or constructions such as the present/past perfect, the present/past progressive, or any other complex (multi-auxiliary) verb construction.
Detection criteria:
- Flag present perfect ('have/has adjusted') and past perfect ('had adjusted') constructions.
- Flag present or past progressive constructions ('is/was adjusting').
- Flag any other complex verb construction that combines an auxiliary verb with a participle in a way that is not one of the six approved forms.
- Confirm every finite verb in the text is one of: infinitive, imperative, simple present, simple past, simple future, or a past participle functioning as an adjective.
Do NOT flag (non-violations):
- A past participle functioning as an adjective (before a noun, or after 'to be'/'to become'/'to stay') is allowed under rule 3.3 — do not confuse it with the disallowed perfect-tense construction that also uses a past participle.
Example — Non-STE: "The system has failed twice this month." -> STE: "The system failed twice this month."

### Rule 3.3 — Use the past participle form as an adjective (default severity: warning)
Statement: A verb's past participle form may be used as an adjective — either directly before the noun it modifies, or after a form of 'to be,' 'to become,' or 'to stay' — to show the condition of something; this is not passive voice. Only use a past participle as an adjective if it (or its adjective sense) is listed in the dictionary, including approved adjectives such as 'permitted' or 'damaged' whose underlying verb is not itself approved.
Detection criteria:
- Confirm each past-participle-as-adjective is positioned either immediately before the noun it modifies, or after a copular verb ('is/are/was/were,' 'become(s),' 'stay(s)') — not as part of a compound/perfect verb tense (which instead violates rule 3.2 or 3.4).
- Flag a past participle used as an adjective if it is not listed in the dictionary as an approved adjective or as an approved verb whose past-participle form is given.
Do NOT flag (non-violations):
- 'The unit is disassembled' or 'the disassembled unit,' describing a state or condition, is compliant STE even though it resembles a passive-voice sentence; distinguish state-description (adjective) uses from true passive-voice action clauses (rule 3.6) by checking whether the sentence is describing an action being done to the subject or simply the subject's condition.
- Approved adjectives derived from a non-approved verb (e.g. 'permitted,' 'damaged') are fine to use if the dictionary lists them with part of speech '(adj)', even though the underlying verb is not approved for use.
- Rule 1.4 governs which verb/adjective forms are dictionary-approved; it does not restrict a compliant past-participle-as-adjective use under this rule to only cases where the actor is stated — that clarity question is decided here and in rule 3.4, not by rule 1.4.
Example — Non-STE: "Do not put more than the weight that is permitted on the trolley." -> STE: "Do not put more than the permitted weight on the trolley."

### Rule 3.4 — Do not use auxiliary verbs to make complex verb constructions (default severity: error)
Statement: Do not build complex verb constructions with auxiliary verbs used as the main verb of a perfect tense or a passive/modal construction — for example 'have/has' plus a past participle to form a perfect tense, or 'is/are/can/must/will' plus a past participle to form a modal or passive construction where the participle functions as the action verb, not as an adjective. This does not cover a past participle used purely as an adjective (rule 3.3) or the narrow permitted descriptive passive with a genuinely unknown agent (rule 3.6) — those are separate, permitted constructions that happen to share the same surface 'be + past participle' form. These disallowed constructions produce non-approved tenses and passive-voice sentences. Instead, identify the true agent of the action and use it as the subject of an approved simple tense (see rule 3.2), or use the imperative for procedural instructions.
Detection criteria:
- Flag 'have/has + past participle' (present perfect, e.g. 'has adjusted') and other auxiliary + past-participle combinations that create a perfect tense.
- Flag modal or auxiliary passive constructions such as 'is to be installed,' 'can be adjusted,' 'must be adjusted,' 'will be adjusted by.'
- Flag these constructions even when combined across a full sentence, e.g. 'The seat is to be installed before you install the cushion.'
Do NOT flag (non-violations):
- A past participle used purely as an adjective after 'to be/become/stay' (rule 3.3) is not a violation of this rule — only participles functioning as the main verb of a complex tense or passive construction are.
- When the text or context names the actual agent (e.g. 'The robot will adjust the sleeve.'), keep that agent as the subject — do not replace a stated agent with 'you'/'we'.
Example — Non-STE: "The operator has adjusted the linkage." -> STE: "The operator adjusted the linkage."

### Rule 3.5 — Use the "-ing" form of a verb only as a technical noun or noun modifier (default severity: error)
Statement: Do not use a word with an '-ing' form as part of a verb phrase (a progressive tense) or to build long modifying clauses attached to a noun. The '-ing' form may be used in two separate, independent ways: (1) as a valid technical noun (for example in a procedure title or heading) or as a functional modifier within a technical noun describing the function of a system, component, part, tool, or material — this path does not require the specific '-ing' word to also appear in the small dictionary-approved general list; or (2) as one of the small number of dictionary-approved general '-ing' words. A word only needs to satisfy one of these two paths, not both.
Detection criteria:
- Flag any '-ing' word used as part of a verb phrase (progressive tense, e.g. 'is opening,' 'are doing') rather than as a technical noun or noun-modifier.
- Flag '-ing' words used to build long modifying phrases or dependent clauses attached to a noun (e.g. 'a mechanic opening a door without observing the safety precautions...').
- For an '-ing' word used as a noun or noun-modifier, confirm it is EITHER a valid technical noun/functional modifier within an approved technical noun (e.g. 'air-conditioning system,' 'grinding wheel,' 'welding torch') OR one of the small dictionary-approved general set (e.g. lighting, opening, routing, servicing as nouns; mating, missing, remaining as adjectives; something as a pronoun; during as a preposition) — it does not need to satisfy both.
Do NOT flag (non-violations):
- '-ing' words used as procedure/section titles or headings (e.g. 'Cleaning,' 'Testing and Fault Isolation,' 'Troubleshooting') are compliant technical-noun uses, not violations.
- An '-ing' word functioning as a modifier describing a component's function within a multi-word noun (e.g. 'switching relay') is compliant.
Example — Non-STE: "When you are doing this procedure, obey all the safety precautions." -> STE: "When you do this procedure, obey all the safety precautions."

### Rule 3.6 — Use the active voice (default severity: error)
Statement: Always write in the active voice, where the grammatical subject performs the action of the sentence. In descriptive writing only, the passive voice is permitted when the agent (the person or thing that does the action) is genuinely unknown; procedural (instructional) writing must always use the active voice.
Detection criteria:
- Test each sentence with 'by whom or by what?' — if the grammatical subject receives the action (typically 'is/are/was/were + past participle,' often followed by a 'by <agent>' phrase), flag it as passive.
- In procedural/instructional text, flag any passive-voice sentence regardless of whether the agent is known — procedures must always be active or imperative.
- In descriptive text, flag a passive-voice sentence only when the agent is actually identifiable from context — do not flag genuine agent-unknown cases.
Do NOT flag (non-violations):
- A passive sentence in descriptive writing where the agent is truly unknown or unknowable (e.g. 'During transmission, the data was corrupted') is compliant and should not be flagged.
- Using 'something' as a placeholder agent is approved only when the agent is genuinely unknown/unknowable, not merely unstated.
- Using 'you' or 'we' as the subject is approved only with positive evidence of who the agent is: 'you' when the reader is genuinely the agent, 'we' when the writer's own organization is genuinely the agent. Do not default to 'you'/'we' just because no agent happens to be stated in the sentence — if the true agent is genuinely unknown, prefer the descriptive passive or 'something' instead.
Example — Non-STE: "The circuits are connected by a switching relay." -> STE: "A switching relay connects the circuits."

### Rule 3.7 — Use an approved verb to describe an action, not a noun or other part of speech (default severity: warning)
Statement: When an approved verb exists that describes the action you mean, use that verb directly rather than a nominalized construction (e.g. 'give an indication of,' 'before the removal of') or another part of speech. If a word is not approved as a verb in the dictionary, do not use it as a verb — restructure the sentence instead, for example with a 'do a/an <noun> of' construction.
Detection criteria:
- Flag nominalized action phrases such as 'do/perform/carry out the <noun> of,' 'give an indication of,' 'before the removal of' where a direct approved verb for that action exists (e.g. 'show,' 'remove').
- Flag a word used as a verb when it is not listed with a verb part of speech in the dictionary — such actions must instead be expressed with a noun-based construction (e.g. 'do a check of').
Do NOT flag (non-violations):
- A construction like 'do a check of' is compliant STE, not an unwanted nominalization, specifically when the underlying word (e.g. 'check') is not approved as a verb in the dictionary.
Example — Non-STE: "The ohmmeter gives an indication of 450 ohms." -> STE: "The ohmmeter shows 450 ohms."

### Rule 4.1 — Write short and clear sentences (default severity: error)
Statement: Write short sentences with clear structure that give accurate instructions and information. In procedures, give instructions directly to the reader in the imperative form; in descriptive text, give each sentence only one topic and build up information gradually across the sentences that follow, and never write abstract statements that omit the accuracy the reader needs.
Detection criteria:
- Flag long, convoluted sentences that pack multiple sequential actions or unrelated clauses together instead of being broken into short, direct steps or single-topic sentences.
- In descriptive text, flag any sentence that contains more than one topic, subject, or idea.
- In procedures, flag descriptive-style or indirect phrasing used instead of a direct imperative instruction.
- Flag abstract statements that do not tell the reader the required action or specific fact (e.g. a bare requirement or a vague claim of change with no specifics).
Do NOT flag (non-violations):
- A sequence of short, single-topic sentences that each build on the previous one is the compliant pattern for descriptive text, not a violation.
Example — Non-STE: "To remove the cover assembly (9), first remove the four screws (10) that attach the cover (11) to the housing (12), and then, after taking the cover (11) off the housing (12), remove the preformed packing (13) and throw it away." -> STE: "Remove the cover assembly (9) as follows:
A. Remove the four screws (10) that attach the cover (11) to the housing (12).
B. Remove the cover (11) from the housing (12).
C. Remove and discard the preformed packing (13)."

### Rule 4.2 — Do not omit words or use contractions to shorten sentences (default severity: error)
Statement: Write every sentence with all of its parts — do not omit nouns, verbs, subjects, or articles to make the sentence shorter, and do not use contractions such as "don't" or "isn't". Omitted words and contractions make a sentence shorter but not easier to read, and can create ambiguity.
Detection criteria:
- Flag any contraction (don't, isn't, aren't, can't, won't, etc.); it must always be written as the full two-word form.
- Flag sentences with an omitted subject, verb, or noun that leaves the actor or action ambiguous (e.g. a conditional clause like "If installed, remove the shims" that does not state what is installed).
- Flag omitted articles before nouns where the omission creates ambiguity, especially between two coordinated nouns (e.g. "Remove the bolt and stop", where "stop" without an article could be misread as a verb).
Do NOT flag (non-violations):
- Omitting the article before all but the first noun in a long series, per rule 4.5, is a separate, permitted construction and not a violation of this rule.
Example — Non-STE: "Rotary switch to INPUT." -> STE: "Set the rotary switch to INPUT."

### Rule 4.3 — Use a vertical list for complex text (default severity: warning)
Statement: When a sentence would otherwise be long because it includes many items (such as parts, components, or documents) or many actions, present those items as a vertical list instead. Introduce the list with a colon, mark each item consistently (dash, bullet, letter, or number), start each item with an uppercase letter, and punctuate the items according to whether each is a full sentence.
Detection criteria:
- Flag a long sentence that strings together multiple items or steps with commas/"and" where a vertical list would clearly be easier to read and understand — the standard sets no specific item-count threshold, so judge by length/complexity and readability rather than a fixed number of items.
- In an existing vertical list, flag a missing colon at the end of the introductory clause before the first item.
- Flag inconsistent capitalization, incorrect end punctuation (a comma or semicolon at the end of an item, a missing period on a full-sentence item, a period on a non-full-sentence item, or a missing period after the last item), or a list that mixes procedural (imperative) and descriptive items together.
- Flag a vertical list where an item does not connect clearly and correctly back to the introductory clause before the colon.
Do NOT flag (non-violations):
- A list item that is not a full sentence correctly has no end-of-item period; only the final item in the list takes a period.
- A sub-list flattened into the main list at a single indentation level (rather than nested) is the compliant layout, not an error.
Example — Non-STE: "The wheel assembly comprises the tire, the tube, the spokes, the spoke fittings, the valve, and the hub." -> STE: "The wheel assembly has these parts:
- The tire
- The tube
- The spokes
- The spoke fittings
- The valve
- The hub."

### Rule 4.4 — Use connecting words and phrases to link related sentences (default severity: warning)
Statement: Use an approved connecting word (such as "and", "but", "then", "thus"), an approved connecting phrase (such as "as a result", "at the same time"), or a demonstrative adjective to link a sentence to the related idea in the sentence before it, giving descriptive text a logical structure and clarifying explanations that follow a work step or a safety instruction.
Detection criteria:
- In descriptive text, flag a sentence that lacks a connecting word/phrase or demonstrative-adjective link to the related idea in the sentence before it, unless the logical relationship is already unmistakable from wording alone — the positive requirement is to use these links, not merely to avoid ambiguity.
- In procedures or safety instructions, flag an explanatory sentence that lacks a connecting word or demonstrative adjective linking it back to the preceding work step, warning, or caution, unless the link is already unmistakable.
- Flag connecting words or phrases that are not approved in the STE dictionary in place of a simple approved connector.
- (Detector heuristic, non-normative) When triage capacity is limited, prioritize cases where the missing link makes the relationship genuinely unclear over cases where it is merely stylistically absent — but do not use this as a reason to skip the rule's positive requirement entirely.
Do NOT flag (non-violations):
- A short sequence of simple, self-explanatory imperative work steps does not need an explicit connecting word between every step.
- A related sentence whose logical relationship to the previous one is already obvious from context and wording is compliant without an explicit connector — connecting words/phrases are one method for showing a link, not a requirement on every adjacent pair.
Example — Non-STE: "Tag the disassembled parts. It will help you during the subsequent procedures." -> STE: "Tag the disassembled parts. This method will help you during the subsequent procedures."

### Rule 4.5 — Use an article or demonstrative adjective before a noun (default severity: error)
Statement: When applicable, use an article (the, a, an) or a demonstrative adjective (this, these) before a noun or multi-word noun to show its position in the sentence; do not omit it to shorten the text. Do not use an article before a noun in a general statement or abstract concept, and do not use a definite article before a noun that is followed by an alphanumeric identifier, since the identifier makes it a proper noun.
Detection criteria:
- Flag a noun or multi-word noun that is missing a required article or demonstrative adjective, where the omission leaves the sentence ambiguous or ungrammatical (e.g. "Turn shaft assembly" or "Data module tells you...").
- Flag a definite article placed before a noun that is immediately followed by an alphanumeric identifier (e.g. "the circuit breaker 36L7").
- In a series of items introduced by a single article, check whether the intended meaning is that a modifier or article applies to the whole series or only to the first item, and flag a mismatch between the article pattern used and the intended meaning.
Do NOT flag (non-violations):
- No article is required before a noun in a general statement or abstract concept (e.g. "Solvents can cause damage to paint.", "This software increases performance.").
- Using an article before only the first noun in a long series of items, to mean the article applies to the whole series, is correct STE style, not an omission error.
Example — Non-STE: "Turn shaft assembly." -> STE: "Turn the shaft assembly."

### Rule 5.1 — Write short sentences with a maximum of 20 words (default severity: error)
Statement: In procedural writing, including warnings, cautions, and other safety instructions, write short sentences with a maximum of 20 words each. If a sentence is longer than 20 words, split it into two or more shorter sentences rather than leaving it as one long sentence.
Detection criteria:
- Count the words in each sentence within procedural text (work steps, warnings, cautions, other safety instructions) and flag any sentence that exceeds 20 words.
- When a long sentence should be split, check whether the resulting actions occur at the same time or in immediate sequence (they belong together as sentences within one work step) versus at genuinely different times (they belong in separate numbered work steps), and flag an incorrect choice between the two.
Do NOT flag (non-violations):
- Notes are governed by rule 5.5, not this rule — a note's sentences may be up to 25 words and are not flagged by the 20-word procedural limit.
Example — Non-STE: "Put preservation oil into the unit through the vent hole until the oil level is approximately 6 mm (0.24 inches) below the surface of the flange cover." -> STE: "Put preservation oil into the unit through the vent hole. Continue until the oil level is approximately 6 mm (0.24 in) below the surface of the flange cover."

### Rule 5.2 — Write only one instruction per sentence unless actions are simultaneous (default severity: error)
Statement: Write only one instruction in each sentence of a procedure, and clearly show the sequence of work steps, usually with numbers or letters. Write more than one instruction in a single sentence only when the actions occur at the same time; you may also write more than one sentence within a single work step when the actions are simultaneous or when a result or limit follows immediately after the action.
Detection criteria:
- Flag a sentence that contains two or more sequential, independent instructions joined by "and" or a comma where the actions do not occur at the same time — these should be separate numbered or lettered work steps instead.
- Flag a procedure split into two separate numbered steps when the two actions actually occur at the same time — these should be one sentence joined by "and".
- Sequence is usually, but not always, shown with numbers or letters — do not flag a compliant unnumbered sequence of steps solely for lacking numeric/letter labels; only flag when the missing sequence indicator actually leaves the order of steps ambiguous.
Do NOT flag (non-violations):
- Two actions joined by "and" that genuinely happen at the same time (e.g. "Cut and remove the wire.") are compliant, not a violation.
- A second sentence within the same work step that states a result, limit, or an action occurring immediately after the first is compliant and should not be split into a new numbered step.
Example — Non-STE: "Set the TEST switch to the middle position and release the SHORT-CIRCUIT TEST switch." -> STE: "A. Set the TEST switch to the middle position.
B. Release the SHORT-CIRCUIT TEST switch."

### Rule 5.3 — Write instructions in the imperative form (default severity: error)
Statement: Write every instruction in a procedure using the imperative (command) verb form, addressed directly to the reader, rather than passive voice or a statement about capability or permission. Do not use "must" immediately before the imperative form unless the instruction is safety-critical or states an important condition.
Detection criteria:
- Flag instructions written in passive voice (e.g. "Oil and grease are to be removed...") instead of the active imperative form (e.g. "Remove oil and grease...").
- Flag instructions phrased as a statement of capability, permission, or fact (e.g. "The test can be continued.") instead of a direct command (e.g. "Continue the test.").
- Flag unnecessary use of "must" immediately before an imperative verb in an instruction that is not safety-critical and does not state a necessary condition.
Do NOT flag (non-violations):
- "Must" is acceptable immediately before or within an instruction when the instruction is safety-critical (e.g. inside a WARNING) or expresses a necessary condition (e.g. "IF YOU MUST CUT THE WIRE...").
Example — Non-STE: "The test can be continued." -> STE: "Continue the test."

### Rule 5.4 — State a leading condition as a descriptive statement, separated by a comma (default severity: error)
Statement: When a work step depends on a condition the reader must know about first, start the instruction with a descriptive statement of that condition, then divide the condition from the command with a comma, placing the imperative instruction after the comma.
Detection criteria:
- Flag an instruction where a condition (introduced by "if", "when", etc.) appears after the command instead of before it (e.g. "Set the switch to NORMAL when the light comes on.").
- Flag a leading condition that is not separated from the following command by a comma, or where the comma is misplaced such that it could change which word an adverb or clause modifies.
Do NOT flag (non-violations):
- A sentence with no genuine leading condition does not need to be restructured under this rule.
Example — Non-STE: "Set the switch to NORMAL when the light comes on." -> STE: "When the light comes on, set the switch to NORMAL."

### Rule 5.5 — Write notes only to give information, not instructions (default severity: error)
Statement: A note must give only descriptive information to help the reader during a procedure — never an instruction, requirement, or limit. Do not use the imperative form in a note, and do not use a note to state a result, tolerance, or limit that belongs directly in the related work step; each sentence in a note may have up to 25 words.
Detection criteria:
- Flag a "NOTE:" that contains an imperative-form verb (a command) — this makes it an instruction, which must instead be a numbered work step.
- Flag a "NOTE:" that contains information necessary to prevent damage or injury — this must instead be a WARNING or CAUTION.
- Flag a "NOTE:" that states a limit, tolerance, or result belonging to a specific work step — this content must be placed directly after the related action within the work step itself.
- Flag any sentence within a note that exceeds 25 words.
- Apply the standard's own note-validity test: read the surrounding procedure with all of its notes removed and confirm the reader can still do the procedure correctly. If removing a note leaves the procedure incomplete or incorrect, the note contains information that must instead be a work step, WARNING/CAUTION, or in-step limit — flag it.
Do NOT flag (non-violations):
- A note that gives only background information, clarification, or an optional alternative — with no command, no safety-critical content, and no work-step limit — is compliant even when it appears among procedural steps.
- In descriptive writing (outside of procedures), a note is compliant only when it is necessary for an illustration or a table that is part of that description; a note used for other purposes in descriptive text is out of place.
Example — Non-STE: "NOTE: Make sure that the avionics ventilation system continues to operate correctly." -> STE: "(6) Make sure that the avionics ventilation system continues to operate correctly."

### Rule 6.1 — Give information gradually (default severity: warning)
Statement: In descriptive text, present information gradually and make sure each sentence contains only one subject. Do not pack multiple facts or ideas about different subjects into one sentence, since this forces the reader to re-read the text to understand it.
Detection criteria:
- Flag sentences that combine information about more than one subject or idea (for example, a system's identity, its function, its internal signal path, and a downstream data transmission all stated in a single sentence).
- Flag dense passages where a large amount of technical information is compressed into very few sentences, forcing the reader to parse several ideas at once.
- Check that each sentence has one clear subject; flag sentences that shift to a new subject partway through via a comma splice or an added clause.
Do NOT flag (non-violations):
- A sentence with a subordinate clause that only defines or qualifies its single subject (rather than introducing a different subject) is not a violation.
Example — Non-STE: "During the approach to the runway, deviation pointers in the course indicators give commands to fly up or down and left or right. This information comes from the VHF transceivers, which are part of the Instrument Landing System." -> STE: "The Instrument Landing System (the system) on the aircraft shows data that helps the pilot during the approach to the runway. This system shows the pilot the deviations from the localizer course and the glideslope path. During the approach to the runway, deviation pointers in the course indicators show the pilot in which direction the aircraft must go."

### Rule 6.2 — Use key words and key phrases to give your text a logical structure (default severity: warning)
Statement: Use key words and key phrases — the same terminology repeated exactly — to connect a sentence to the ideas introduced earlier in the paragraph (not necessarily only the immediately preceding sentence), and use approved connecting words or phrases (for example, "and," "but," "then," "thus," "as a result," "at the same time") as one method, among others, to signal how a sentence relates to an earlier one. This gives the text a logical, easy-to-follow structure.
Detection criteria:
- Flag a sentence that does not repeat a key word/phrase from an earlier sentence in the paragraph and does not otherwise signal its relationship to what came before — the rule's positive requirement is consistent key-word/key-phrase repetition and connector use, not merely avoiding ambiguity.
- Flag a term that was introduced earlier in the paragraph and is then referred to with different wording instead of being repeated exactly (this reinforces rule 1.11 at the level of paragraph flow).
- Flag a sentence expressing a result, contrast, addition, or simultaneous event that does not use an approved connecting word/phrase or repeated key term to signal that relationship.
- (Detector heuristic, non-normative) When triage capacity is limited, prioritize cases where the missing link makes the relationship genuinely unclear over purely stylistic gaps — but this does not redefine the rule itself as ambiguity-only.
Do NOT flag (non-violations):
- The first (topic) sentence of a new paragraph is expected to introduce new information and is not required to repeat a key word from the prior paragraph.
- A sentence that links back to an earlier sentence in the chain (not only the immediately preceding one) is compliant — exact key-word repetition in every adjacent pair is not mandatory.
- A short sequence of simple, self-explanatory sentences whose relationship is already clear from context does not need an explicit connecting word between every pair.
Example — Non-STE: "The Instrument Landing System (the system) on the aircraft shows data that helps the pilot during the approach to the runway. The unit displays the deviations from the localizer course and the glideslope path." -> STE: "The Instrument Landing System (the system) on the aircraft shows data that helps the pilot during the approach to the runway. This system shows the pilot the deviations from the localizer course and the glideslope path."

### Rule 6.3 — Write short sentences — maximum 25 words in descriptive text (default severity: error)
Statement: In descriptive writing, use a maximum of 25 words per sentence. Descriptive text is permitted a higher word count than procedural text because its subject matter is inherently more complex, but any sentence over the limit must still be split into shorter sentences.
Detection criteria:
- Count the words in each sentence of descriptive text and flag any sentence with more than 25 words.
- Within a flagged sentence, identify coordinated clauses joined by 'and,' 'which,' or a list of commas as likely split points.
Do NOT flag (non-violations):
- This 25-word limit is specific to descriptive text; do not apply it to procedural instruction steps, which have their own (lower) sentence-length limit.
Example — Non-STE: "A smartphone is a cellular telephone that has an integrated computer and many other functions, such as an operating system, internet browsing as well as the ability to run software applications." -> STE: "A smartphone is a cellular telephone that has an integrated computer and many other functions. It includes an operating system and an internet browser, and it can also operate software applications."

### Rule 6.4 — Use paragraphs to show related information (default severity: warning)
Statement: Structure descriptive text into paragraphs, where each paragraph opens with a topic sentence that states what the paragraph is about, and every following sentence explains or adds information related to that topic. A new paragraph signals to the reader that a new or different topic follows.
Detection criteria:
- Flag a paragraph that does not open with a clear topic sentence stating its subject — for example, one that opens with a supporting detail or a sentence that assumes context not yet established.
- Flag a single block of text covering multiple distinct pieces of related information that should instead be split into separate paragraphs, each with its own topic sentence.
- For each sentence after the first in a paragraph, check that it explains or adds information to that paragraph's topic sentence; flag any sentence that instead belongs to a different topic.
Example — Non-STE: "A lightning strike can cause damage to the aircraft at the attachment points. From the attachment points, the lightning strike usually goes aft through the structure and can cause a malfunction of the electrical and electronic systems. If a lightning strike occurs, the maintenance personnel must do an inspection of the aircraft for damage before the next flight." -> STE: "A lightning strike can cause damage to the aircraft. The damage usually occurs at the attachment points.

From the attachment points, the lightning strike usually goes aft through the structure of the aircraft. The high current of the lightning strike can cause damage to the mechanical systems of the aircraft. Thus, a permanent or a temporary malfunction of the electrical and electronic equipment and systems can occur.

If a lightning strike occurs, it is necessary to do an inspection of the aircraft for damage. The maintenance personnel must do this inspection before the next flight."

### Rule 6.5 — Make sure that each paragraph has only one topic (default severity: warning)
Statement: Each paragraph in descriptive text must cover exactly one topic. The topic sentence — usually containing a key word and/or a connecting word or phrase — states that topic, and every other sentence in the paragraph must relate to it; do not combine two or more distinct topics in the same paragraph.
Detection criteria:
- Identify the topic sentence of each paragraph, then check whether every subsequent sentence in that paragraph still relates to that same topic; flag paragraphs where a sentence introduces an unrelated topic.
- Flag a paragraph that cannot be summarized by a single topic statement because it actually covers two or more distinct subjects.
Do NOT flag (non-violations):
- A paragraph may cover several related sub-points as long as they are all part of one larger, singular topic — this is not a violation.
Example — Non-STE: "The Instrument Landing System (the system) on the aircraft shows data that helps the pilot during the approach to the runway. This system shows the pilot the deviations from the localizer course and the glideslope path. This data about deviations from the localizer course and glideslope path comes from two VHF transceivers. These transceivers transmit this data to Air Traffic Control." -> STE: "The Instrument Landing System (the system) on the aircraft shows data that helps the pilot during the approach to the runway. This system shows the pilot the deviations from the localizer course and the glideslope path.

This data about deviations from the localizer course and glideslope path comes from two VHF transceivers. These transceivers transmit this data to Air Traffic Control."

### Rule 6.6 — No paragraph may have more than six sentences (default severity: error)
Statement: Limit each paragraph in descriptive text to a maximum of six sentences. If a paragraph would require more than six sentences, divide it into two or more smaller paragraphs, each covering a distinct part of the topic.
Detection criteria:
- Count the sentences in each paragraph and flag any paragraph with more than six sentences.
- For a flagged paragraph, identify the point where the topic narrows or shifts, since that is the natural split point (see rule 6.5).
Do NOT flag (non-violations):
- How a vertical-list item counts toward sentence-length limits is governed by rule 8.4, not this rule — do not apply a separate list-counting assumption here.
Example — Non-STE: "The shut-off valve operates in the valve body (21). The valve body (21) has an aluminum alloy ball (27), a retaining ring (31), two seals (26), and a spring (25). The spring (25) holds the ball (27) in position to prevent internal leakage. The preformed packings (18), (2) and (30) are installed on the seals (26), the shaft (28), and in the valve body. They prevent external leakage. One of the two seals (26), on which the spring (25) operates, has the function of a relief valve. It operates when the pressure applied in the opposite direction is more than a set value." -> STE: "The shut-off valve operates in the valve body (21). The valve body (21) has an aluminum alloy ball (27), a retaining ring (31), two seals (26), and a spring (25).

The spring (25) holds the ball (27) in position to prevent internal leakage. The preformed packings (18), (2) and (30) are installed on the seals (26), the shaft (28), and in the valve body. They prevent external leakage. One of the two seals (26), on which the spring (25) operates, has the function of a relief valve. It operates when the pressure applied in the opposite direction is more than a set value."

### Rule 7.1 — Use an applicable word to identify the level of risk (default severity: error)
Statement: Immediately identify the level of risk in a safety instruction with an applicable signal word (or symbol) — use "warning" when there is a risk of injury or death, and "caution" when there is only a risk of damage to objects, tools, or equipment. If both a warning-level and a caution-level risk are present together, label the instruction as a "warning."
Detection criteria:
- Flag any safety-relevant instruction (text describing a hazardous action, hazardous material, or a precaution against harm) that has no leading signal word or symbol identifying its risk level.
- Flag a "CAUTION" label on an instruction whose described hazard is actually a risk of injury or death — it must be labeled "WARNING" instead.
- When an instruction describes both a risk of injury/death and a risk of property damage together, flag anything other than a "WARNING" label as incorrect.
Do NOT flag (non-violations):
- STE does not mandate a specific format (uppercase text, colon placement, boldface, icon style) for the signal word — only that an applicable word or symbol identifying the risk level is present. Do not flag pure formatting/style-guide choices under this rule.
- Alternative words such as "danger," "attention," or "notice," or graphical safety symbols, are not blanket-approved substitutes for "warning"/"caution" by ASD-STE100 itself — the standard says other industries or domains can use different words or categories. Treat use of an alternative signal word as domain/style-directive-dependent: confirm it against the applicable technical-publication specification, style guide, or official directive (e.g. ANSI Z535, ISO 3864, ISO 45001), and confirm it communicates the correct risk level, before treating it as compliant.
Example — Non-STE: "CAUTION: EXTREME CLEANLINESS OF OXYGEN TUBES IS IMPERATIVE." -> STE: "WARNING: MAKE SURE THAT THE OXYGEN TUBES ARE FULLY CLEAN. OXYGEN AND GREASE MAKE AN EXPLOSIVE MIXTURE. AN EXPLOSION CAN CAUSE INJURY OR DEATH."

### Rule 7.2 — Start a safety instruction with a clear and accurate command or condition (default severity: error)
Statement: Begin a safety instruction with a clear, accurate command telling the reader what to do or not do; if the reader needs to know a condition before starting the procedure or work step, begin with that condition instead. Either way, the actionable part must come first so the reader immediately knows how to prevent an accident.
Detection criteria:
- Flag a safety instruction that opens with the explanation of risk or consequence before stating the command or condition, instead of leading with the actionable command/condition.
- Flag a command that is vague or abstract rather than a clear, specific, actionable instruction (e.g., "be careful," "use caution" instead of naming the specific action to take or avoid).
- Flag a safety instruction whose hazard only applies during a specific circumstance (e.g., while performing a certain action) but that omits the triggering "when"/"while" condition, leaving the reader unsure when the precaution applies.
Example — Non-STE: "WARNING: THE SPRAY PAINT CAN CAUSE INJURY TO YOUR EYES. WHILE YOU USE THE SPRAY PAINT, POINT THE SPRAY AWAY FROM YOUR FACE." -> STE: "WARNING: WHILE YOU USE THE SPRAY PAINT, POINT THE SPRAY AWAY FROM YOUR FACE. THE SPRAY PAINT CAN CAUSE INJURY TO YOUR EYES."

### Rule 7.3 — Give an explanation to show the risk or possible result (default severity: warning)
Statement: If it is possible, after the command or condition in a safety instruction (rule 7.2), give an explanation that clearly states the specific risk or possible result if the reader does not obey it. A concrete, specified risk helps the reader understand why the precaution matters and makes them more likely to follow it. The explanation is conditional on it being possible to state — not every WARNING or CAUTION is automatically non-STE for omitting one.
Detection criteria:
- Flag a WARNING or CAUTION with no explanation as needing review, not as an automatic error — escalate to an error only when the risk/result is clearly derivable from the available context or an applicable directive requires it.
- Flag an explanation that is vague or generic (e.g., "this is dangerous," "this could cause a problem") rather than a specific, concrete risk or result (the actual injury, damage, or hazardous mechanism) — this remains a hard flag, since a vague explanation is present but inadequate.
- Check that the explanation's severity matches the signal word used (rule 7.1): a WARNING's explanation should describe injury or death, a CAUTION's explanation should describe damage to objects or equipment.
Example — Non-STE: "CAUTION: DO NOT USE BLEACH OR CLEANSERS THAT CONTAIN CHLORINE TO CLEAN THE UNIT." -> STE: "CAUTION: DO NOT USE BLEACH OR CLEANSERS THAT CONTAIN CHLORINE TO CLEAN THE UNIT. THESE CLEANING AGENTS CAN CAUSE CORROSION."

### Rule 8.1 — Do not use the semicolon (default severity: error)
Statement: You can use all standard English punctuation marks except the semicolon (;). Where a semicolon would normally join two related independent clauses, write two separate sentences instead.
Detection criteria:
- Flag every semicolon (;) that occurs in author-written text, regardless of whether it joins two independent clauses, appears in a list item, a fragment, a heading, or any other construction — the standard prohibits the semicolon outright, not only the clause-joining use.
- Treat every flagged semicolon as a hard violation regardless of how closely related the two clauses are.
Do NOT flag (non-violations):
- A semicolon that appears inside immutable reproduced text that must not be altered (e.g. a verbatim title, placard, or label text — see rule 8.6) is not a violation of this rule.
- This exception is narrow: it does not extend to ordinary author-written quotations or paraphrased quoted speech — those remain subject to the semicolon prohibition like any other author-written text.
Example — Non-STE: "Examine the removed parts; replace the damaged ones." -> STE: "(1) Examine the removed parts for damage. (2) Replace the damaged part(s)."

### Rule 8.2 — Use hyphens to connect words that are directly related (default severity: warning)
Statement: Use a hyphen (-) to connect two or more words that are directly related, including multi-word adjectives before a noun, two-word numbers or fractions, letter/number-plus-noun shape terms, noun-derived compound verbs, and prefixes ending in a vowel joined to a root word starting with a vowel.
Detection criteria:
- Flag a multi-word adjectival phrase directly before a noun that functions as a single modifier but lacks a hyphen (e.g. 'low altitude flight', 'quick release fastener').
- Flag a two-word number or fraction written without a hyphen (e.g. 'forty seven', 'three sixteenths').
- Flag a term combining an uppercase letter or a number with a noun to describe a shape or configuration that lacks a hyphen (e.g. 'L shaped bracket', '3 prong connector').
- Flag a compound verb formed from a noun (or other part of speech) plus a verb that lacks a hyphen (e.g. 'heat treat', 'jump start').
- Flag a term where a prefix ending in a vowel is joined to a root word starting with a vowel but lacks a hyphen (e.g. 'preamplifier', 'deicing', 'antiicing', 'preengage' should be 'pre-amplifier', 'de-icing', 'anti-icing', 'pre-engage').
Do NOT flag (non-violations):
- A dash — a longer mark used to divide ideas, show a range, or signal a pause — is a different punctuation mark from the hyphen and is not covered by this rule.
Example — Non-STE: "Check the low altitude flight envelope." -> STE: "Check the low-altitude flight envelope."

### Rule 8.3 — Use parentheses only for these seven approved purposes (default severity: warning)
Statement: Use parentheses only to: reference an illustration or other text; give a letter or number identifying an item on an illustration or in text; identify a work-step number in a procedure; show an abbreviation; give the singular and plural forms of a noun together; explain a word or part of a sentence; or present an alternative.
Detection criteria:
- Flag parenthetical content that does not fit one of the seven approved uses: illustration/text reference, item index letter/number, procedure step number, abbreviation, singular/plural form, brief explanatory aside, or alternative.
- Flag parentheses used to insert a long, tangential, or unrelated remark rather than one of the short approved uses.
Do NOT flag (non-violations):
- An index number or letter immediately after a noun, such as 'the valve (10, Figure 1)' or 'the hoses (2) and (12)', is a compliant identifier use and should not be flagged as extraneous information.
Example — Non-STE: "A Liquid Crystal Display flat-panel display uses the light-modulating properties of liquid crystals." -> STE: "A Liquid Crystal Display (LCD) is a flat-panel display that uses the light-modulating properties of liquid crystals."

### Rule 8.4 — In a vertical list, a colon has the effect of a period on word count (default severity: warning)
Statement: When a colon introduces a vertical list, it acts like a period: the lead-in text before the colon must not exceed the applicable sentence word-count limit (20 words for a procedural sentence, 25 words for a descriptive sentence), and each item after the colon is counted as a new, independent sentence subject to that same limit.
Detection criteria:
- Count the words before a colon that introduces a vertical list and flag it if it exceeds 20 words (procedural sentence) or 25 words (descriptive sentence).
- Count the words of each item that follows the colon in the vertical list as its own sentence, and flag any single item that exceeds 20 words (procedural) or 25 words (descriptive).
Do NOT flag (non-violations):
- A colon that does not introduce a vertical list (for example, in a ratio, a time notation, or a title/subtitle separator) is not governed by this rule.
Example — Non-STE: "To extinguish a possible fire, portable fire extinguishers are installed in these different areas of the aircraft that are described in more detail in the maintenance manual and its supplements:" -> STE: "To extinguish a possible fire, portable fire extinguishers are installed in these areas: - The cockpit - The cabin - The cabin sub-compartment - The crew rest compartment."

### Rule 8.5 — Text in parentheses counts as one word (default severity: info)
Statement: When counting words for a sentence's word-count limit, count an entire parenthetical remark as exactly one word of that sentence, regardless of how many words it actually contains. The words inside the parentheses are also counted separately as their own independent sentence against its own limit. A parenthetical identifier (a number, a letter, an alphanumeric identifier, or an abbreviation) likewise counts as one word.
Detection criteria:
- When computing a sentence's word count for length-limit checks, count its entire parenthetical remark as one word, not as the number of words it contains.
- Separately, count the words inside the parentheses as an independent sentence and check that sub-count against the applicable procedural/descriptive word-count limit.
- Count a parenthetical numeric, letter, or alphanumeric identifier (e.g. '(10)', '(B/C)') as one word of the surrounding sentence.
Do NOT flag (non-violations):
- This rule only affects how words are counted; it does not restrict what content may appear inside parentheses (see rule 8.3).
Example — Non-STE: "Make sure that the EMER pushbutton switch is released. The EMER legend is off." -> STE: "Make sure that the EMER pushbutton switch is released (the EMER legend is off)."

### Rule 8.6 — Count numbers, units, abbreviations, identifiers, quoted text, titles, and proper nouns as one word each (default severity: info)
Statement: When counting words for a sentence's word-count limit, count each of the following as a single word: a standalone number; a number together with its unit of measurement; an abbreviation, acronym, or initialism; an alphanumeric identifier; a block of quoted text (including text distinguished by uppercase or a different font to show quotation); a title, heading, or text reproduced from a placard or label; and a proper noun naming an individual, group, organization, or geopolitical entity. Numbers that are only paragraph or work-step numbering are not counted at all.
Detection criteria:
- When counting a sentence's words, count a standalone number (e.g. '13', 'twenty-one') as one word, and count a number together with its adjacent unit of measurement (e.g. '10 °C', '20 kg', '10 a.m.') as a single word.
- Count each abbreviation, acronym, or initialism (e.g. 'NASA', 'VPN', 'No. 1') and each alphanumeric identifier (e.g. '36L7') as one word.
- Count an entire block of quoted text, or text shown in uppercase/different font to indicate quotation (e.g. a switch legend, a formula), as one word regardless of how many words it contains.
- Count an entire title, heading, or verbatim placard/label text as one word, and count an entire proper noun for a specific individual, group/organization, or geopolitical entity (e.g. 'United States of America') as one word.
Do NOT flag (non-violations):
- Numbers used solely to number paragraphs or procedural work steps (document numbering) are excluded from the count entirely — they are not counted as one word, they are not counted at all.
Example — Non-STE: "The maintenance team does a test of this system each day at 10 a.m." -> STE: "The maintenance team does a test of this system each day at 10 a.m."

### Rule 8.7 — Hyphenated words count as one word (default severity: info)
Statement: A hyphenated group of words that functions as a single adjective before a noun, or as a compound technical noun built for clarity, counts as one word when counting sentence length — even though it is made of multiple hyphen-joined components.
Detection criteria:
- When counting sentence length, count each whitespace-delimited hyphenated group (e.g. 'soap-and-water', 'trial-and-error', 'cutoff-switch') as one word — not the number of hyphen-joined components inside it.
- When a phrase contains more than one whitespace-separated hyphenated group (e.g. 'main-gear-door retraction-winch handle'), count each group separately as one word each, not the whole phrase as a single word — this phrase is 3 words: 'main-gear-door' (1), 'retraction-winch' (1), 'handle' (1).
- Apply this both to hyphenated compounds functioning as adjectives before a noun and to hyphenated technical nouns constructed for clarity.
Do NOT flag (non-violations):
- Do not confuse this word-counting rule with rule 8.2, which governs when a hyphen should be inserted in the first place — this rule only affects how an already-hyphenated group is counted.
Example — Non-STE: "Clean the surface with a solution of soap and water." -> STE: "Clean the surface with a soap-and-water solution."

### Rule 9.1 — Use a different sentence construction when a word-for-word replacement is not enough (default severity: warning)
Statement: When a non-approved word cannot simply be swapped for an approved word with the same part of speech and the same meaning, do not force a literal word-for-word replacement. Instead, restructure the whole sentence using approved words so it preserves the original meaning clearly and grammatically.
Detection criteria:
- Flag a sentence where a non-approved word's dictionary alternative has a different part of speech or would create a grammatically awkward or leftover structure if substituted in place (e.g. an adjective's approved verb replacement left inside an unchanged 'must be ...' construction).
- Flag a sentence where a word-for-word substitution would produce a meaningless or nonsensical result (e.g. replacing a verb with its only listed dictionary alternative when that alternative has an unrelated sense in this context).
- Flag a sentence where the chosen approved substitute changes the intended meaning of the original word (e.g. substituting 'immediately' for 'just' in a restrictive sense).
- Flag a sentence containing a word that is not in the STE dictionary at all and that has not been reworded around an approved synonym or paraphrase.
Do NOT flag (non-violations):
- A straightforward word-for-word substitution is compliant, not a violation of this rule, when the replacement has the same part of speech and preserves the exact meaning — this rule applies only when that simple substitution is not sufficient.
Example — Non-STE: "The oil level on the sight gauge must be visible during the test." -> STE: "During the test, make sure that you can see the oil level on the sight gauge."

### Rule 9.2 — Use each approved word only with its approved meaning and approved part of speech (default severity: error)
Statement: Many STE-approved words carry only one approved meaning and/or one approved part of speech, which can be narrower than their meanings in standard English. Always use an approved word only in the sense and grammatical role the dictionary assigns it, never in another standard-English sense or part of speech it happens to also have.
Detection criteria:
- Flag an approved word used with a standard-English meaning that differs from its single STE-approved meaning (e.g. 'wear' meaning 'put on clothing' instead of its approved meaning 'become damaged by friction'; 'extend' meaning 'apply to' instead of 'increase in dimension or range').
- Flag an approved word used as a part of speech other than the one the dictionary approves for it (e.g. 'work' used as a verb when it is approved only as a noun; 'help' used as a noun when approved only as a verb; 'damage' used as a verb when approved only as a noun).
- Flag a physical-movement verb or preposition ('go down', 'go through', 'turn', 'see') used abstractly for a condition, requirement, or coming to know something, rather than its approved literal/physical sense.
Do NOT flag (non-violations):
- A small set of words are approved with more than one part of speech or meaning (e.g. 'flush' as both a verb and an adjective); using either approved sense, distinguishable by its position in the sentence, is compliant.
Example — Non-STE: "Wear protective clothing." -> STE: "Use (or put on) protective clothing."

### Rule 9.3 — Do not combine approved words into phrasal verbs (default severity: error)
Statement: Do not combine an approved verb with a preposition or particle to form a phrasal verb whose combined meaning differs from the individual approved meanings of its parts (e.g. 'put out' meaning 'extinguish'). Use the single approved word that expresses the intended meaning instead. A small number of phrasal verbs with a restricted approved meaning (e.g. 'put on', 'come on') are dictionary exceptions and remain permitted.
Detection criteria:
- Flag a verb-plus-preposition/particle combination whose meaning is not the literal sum of the two approved words' individual approved meanings (e.g. 'put out' a fire, 'give off' fumes).
- Before flagging, check the combination against the small set of dictionary-approved phrasal-verb exceptions (e.g. 'put on', 'come on'); do not flag those when used with their restricted approved meaning.
Do NOT flag (non-violations):
- A verb followed by a preposition used with its literal, separate physical meaning (e.g. 'put the tool on the table') is not a phrasal verb and is not a violation.
Example — Non-STE: "After you put out the fire, close the valve on the fire extinguisher." -> STE: "After you extinguish the fire, close the valve on the fire extinguisher."

### Rule 9.4 — Use consistent terminology and wording for the same item and the same type of work step (default severity: warning)
Statement: Once you choose a technical noun for an item, or a sentence style/wording for a recurring type of instruction, use that exact same term and wording every time that item or instruction type occurs in the text, rather than varying the phrasing for the sake of variety.
Detection criteria:
- Flag different terms used for what is clearly the same item across the text (e.g. 'main body', 'body', and 'body assembly' all referring to the same part).
- Flag different wordings or sentence constructions used for what is functionally the same type of recurring work step or instruction (e.g. 'lubricate the bolts' and 'apply a small quantity of oil to the threads of the bolts' used interchangeably for the identical action).
- Flag inconsistent verb choice for the same recurring action across similar steps (e.g. 'torque' vs 'torque-tighten' used for the same tightening action).
Do NOT flag (non-violations):
- Genuinely different items or different actions are allowed different wording — this rule applies only when the same item or the same type of instruction is being described more than once.
Example — Non-STE: "Put the housing (8) in its installation position on the main body (9). Lubricate the two bolts (10) with oil." -> STE: "Put the housing (8) in its installation position on the body assembly (9). Apply a small quantity of oil to the threads of the two bolts (10)."

PROCESSING METHODOLOGY (apply in this order before judging any rule below):
1. classify-block-context -- Label each content block before evaluating any rule: procedural-work-step | warning | caution | note | descriptive-paragraph | vertical-list-item | title-or-heading | quoted-text | table-cell. Rules that depend on appliesTo/contextPrerequisites (see individual rule records) require this label; if the caller does not supply one, the checker must return 'context required' for those rules rather than guess.
2. protect-immutable-spans -- Identify spans that must not be altered and are exempt from word-choice rules (1.x, 9.x) and count as one word (rule 8.6): quoted text, titles/headings, placard/label text, alphanumeric identifiers, proper nouns of individuals/groups/organizations/geopolitical entities. The rule 8.1 semicolon prohibition and rule 1.14 spelling rule both carry a narrow exception for this protected text only -- an author-written semicolon or spelling choice outside a protected span is never exempt.
3. segment-sentences-and-lists -- Split each block into sentences on '.', '!', '?' boundaries, respecting protected spans (do not split inside quoted text or an abbreviation like 'a.m.'). For vertical lists (rule 4.3), the colon before the list has the effect of a period (rule 8.4): everything before the colon is one sentence, and each subsequent list item is a separate sentence for word-count purposes.
4. tokenize-and-apply-word-count-rules -- Tokenize each sentence into words, applying the count exceptions in this order: (a) a hyphenated group functioning as one adjective or one compound technical noun counts as one word (rule 8.7); (b) a number, a number+unit pair, an abbreviation, an alphanumeric identifier, quoted text, a title/heading/placard/label, or a proper noun counts as one word (rule 8.6); (c) parenthetical text counts as one word in the containing sentence, but also forms its own sentence for internal word-count purposes (rule 8.5).
5. apply-sentence-length-limits -- Compare the tokenized word count against the applicable limit from the block's context label (step 1): 20 words for procedural-work-step/warning/caution (rule 5.1), 25 words for note (rule 5.5) and descriptive-paragraph (rule 6.3). A block with no context label cannot be checked against a length rule with confidence; return 'context required'.
6. resolve-vocabulary -- For each remaining token (outside protected spans), resolve it against dictionary.json first, then against the configured termbase (termbase-schema.json) per its resolutionOrder, then against the technicalNounCategories/technicalVerbCategories examples in ste-rules.json rules 1.5/1.12 as supporting (not sufficient) evidence. An unresolved token is 'review required', never an automatic pass -- see rules 1.1-1.4, 1.6, 1.8, 3.1, 3.3, 3.7, 9.1-9.3.
7. apply-syntax-and-style-rules -- Apply the remaining grammar/style rules (voice, tense, punctuation, structure) to the classified, tokenized, vocabulary-resolved text.

CROSS-RULE PRECEDENCE (use this to decide which rule governs when more than one could match the same text):
- Conflict: Rules 3.3 (past participle as adjective), 3.4 (no auxiliary + participle complex constructions), and 3.6 (active voice / permitted descriptive passive) can all match the same surface form 'is/are/was/were + past participle'.
  1) If the participle describes a state/condition (before a noun, or after to be/become/stay, with no implied agent performing an action) -> rule 3.3 governs; compliant if the participle is dictionary-approved.
  2) Else, if the sentence is descriptive writing and the agent is genuinely unknown/unknowable -> rule 3.6's permitted descriptive passive governs; compliant.
  3) Otherwise -> rule 3.4 governs; flag as a disallowed complex/passive construction.
- Conflict: Rules 1.1/1.6 (word approval) vs. 1.5/1.12 (technical noun/verb categories) vs. 1.8 (company/industry/subject-field term).
  1) Dictionary lookup first (dictionary.json): if approved and used with its approved meaning/part of speech, compliant under 1.1-1.4.
  2) If not approved or absent from the dictionary: check whether an approved company/industry/subject-field term exists for the concept (termbase.json) -- if so, that exact term must be used (rule 1.8) in preference to inventing or generalizing.
  3) If no termbase entry exists: check technical-noun (1.5) / technical-verb (1.12) category fit as supporting evidence, returning 'review required' rather than an automatic pass when category fit is the only evidence.
- Conflict: Rule 8.1 (no semicolon) vs. rule 8.6/step-2 protected spans.
  1) A semicolon inside a protected/immutable span (quoted label, placard, verbatim title) is not a violation.
  2) A semicolon anywhere else in author-written text is always a violation, regardless of clause structure.

Note: This spec covers deterministic mechanics only (segmentation, counting, protected text, resolution order). It does not replace the semantic judgment required by rules flagged manualReviewRequired in checkerPolicy (e.g. 1.8, 1.12, 4.3, 4.4, 6.2, 7.3) -- those still require an LLM call or human review per rule.

STE BACKGROUND (foundational conventions the rules above assume):
- STE does not give rules for abbreviations, text formatting (typeface, numbering, lettering), or units of measurement -- those are left to applicable technical-publication specifications, style guides, and other official directives.
- STE is not a complete grammar reference and cannot be used alone -- it is intended to be used together with other applicable specifications and directives.
- STE approved meanings and spelling are based on American English and the Merriam-Webster's Collegiate Dictionary (11th ed.).

COMMONLY MISUSED WORDS (the standard's own list -- treat as a strong prior, not exhaustive):
- acceptable (adj) -> PERMITTED (adj)
- alternate (adj) -> ALTERNATIVE (adj)
- any (adj) -> None or a different sentence construction
- avoid (v) -> PREVENT (v)
- both (adj) -> THE TWO (TN)
- check (v) -> CHECK (n)
- cover (v) -> COVER (TN)
- complete (adj) -> COMPLETED (adj)
- damage (v) -> DAMAGE (n)
- ensure (v) -> MAKE SURE (v)
- fit (v) -> INSTALL (v)
- follow (v) -> OBEY (v)
- further (adj) -> MORE (adj)
- further (adv) -> MORE (adv)
- have to (v) -> Use an action verb in the imperative form
- however (adv) -> BUT (conj)
- insert (v) -> PUT (v)
- main (adj) -> PRIMARY (adj)
- may (v) -> CAN (v)
- need (v) -> NECESSARY (adj)
- now (adv) -> AT THIS TIME
- old (adj) -> REMAINING (adj), USED (adj), EXPIRED (adj)
- over (prep) -> ABOVE (prep), ON (prep), ALONG (prep)
- people (n) -> PERSON (n), PERSONNEL (n)
- perform (v) -> DO (v)
- portion (n) -> PART (n)
- press (v) -> PUSH (v)
- reach (v) -> GET (v)
- repeat (v) -> DO (v) ... AGAIN
- required (v) -> NECESSARY (adj)
- rotate (v) -> TURN (v)
- secure (v) -> ATTACH (v), SAFETY (v)
- shall (v) -> MUST (v)
- should (v) -> MUST (v)
- since (conj) -> BECAUSE (conj)
- test (v) -> TEST (n)
- therefore (adv) -> THUS (adv), AS A RESULT
- under (prep) -> BELOW (prep), IN (prep), LESS THAN
- using (v) -> USE (v), WITH (prep)

TEXT TO EVALUATE:
"""
<PASTE THE TEXT TO EVALUATE HERE>
"""

INSTRUCTIONS:
- Only flag violations of the rules listed above; never invent a rule id that is not listed.
- For every violation, "quote" must be an exact, verbatim substring copied from TEXT (so it can be located and highlighted).
- Use each rule's default severity unless the specific instance clearly warrants a different one (error = blocks compliance, warning = should be fixed, info = advisory).
- Do not report the same violation more than once, and do not flag a rule if TEXT already complies with it.
- If you are not confident a rule is actually violated, do not report it.

Respond with ONLY valid JSON (no markdown code fences, no commentary) matching this shape:
{
  "violations": [
    {
      "ruleId": "1.1",
      "quote": "exact text copied from TEXT",
      "message": "specific explanation of the deviation",
      "severity": "error",
      "suggestedFix": "a compliant replacement for the quoted text"
    }
  ]
}
If there are no violations, respond with {"violations": []}.
