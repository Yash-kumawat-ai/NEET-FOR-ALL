-- =================================================================
-- TOPICS — representative coverage of high-weightage chapters
-- =================================================================

-- PHYSICS: Optics (10% weightage)
with c as (select id from public.chapters where slug = 'optics' and subject_id = (select id from public.subjects where slug='physics'))
insert into public.topics (chapter_id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, position) values
  ((select id from c), 'reflection-of-light',   'Reflection of Light',                'Laws of reflection, plane and curved mirrors, image formation, mirror formula and magnification.', 35, 2, 1.5, 1),
  ((select id from c), 'refraction-of-light',   'Refraction of Light',                'Snell''s law, refractive index, total internal reflection, refraction through prisms.', 40, 3, 1.8, 2),
  ((select id from c), 'lenses-and-optical-instruments','Lenses & Optical Instruments','Thin lens formula, combinations, eye, microscope, telescope.',                       45, 3, 2.0, 3),
  ((select id from c), 'wave-optics',           'Wave Optics',                        'Huygens'' principle, interference, Young''s double slit, diffraction, polarization.', 50, 4, 2.5, 4),
  ((select id from c), 'dispersion-of-light',   'Dispersion of Light',                'Spectrum, scattering, rainbow formation, chromatic aberration.',                      30, 2, 1.0, 5),
  ((select id from c), 'optical-instruments',   'Human Eye & Defects of Vision',      'Accommodation, near point, myopia, hypermetropia, astigmatism, corrective lenses.',  25, 2, 1.2, 6)
on conflict (chapter_id, slug) do update set name = excluded.name, summary = excluded.summary;

-- PHYSICS: Current Electricity (7%)
with c as (select id from public.chapters where slug = 'current-electricity' and subject_id = (select id from public.subjects where slug='physics'))
insert into public.topics (chapter_id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, position) values
  ((select id from c), 'ohms-law',              'Ohm''s Law & Resistivity',           'V = IR, drift velocity, mobility, temperature dependence of resistance.',             30, 2, 1.5, 1),
  ((select id from c), 'kirchhoff-laws',        'Kirchhoff''s Laws & Circuits',       'KCL, KVL, Wheatstone bridge, meter bridge, potentiometer.',                           45, 4, 2.0, 2),
  ((select id from c), 'cells-emf-internal-r',  'Cells, EMF & Internal Resistance',   'Series and parallel grouping of cells, terminal voltage.',                            30, 3, 1.5, 3),
  ((select id from c), 'heating-effect',        'Heating Effect of Current',          'Joule''s law, electric power, energy dissipation.',                                   25, 2, 1.0, 4),
  ((select id from c), 'rc-circuits',           'RC Circuits',                        'Charging and discharging of capacitors through a resistor.',                          30, 3, 1.0, 5)
on conflict (chapter_id, slug) do update set name = excluded.name, summary = excluded.summary;

-- PHYSICS: Electrostatics (6%)
with c as (select id from public.chapters where slug = 'electrostatics' and subject_id = (select id from public.subjects where slug='physics'))
insert into public.topics (chapter_id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, position) values
  ((select id from c), 'coulombs-law',          'Coulomb''s Law',                     'Force between point charges, principle of superposition.',                            30, 2, 1.0, 1),
  ((select id from c), 'electric-field',        'Electric Field & Field Lines',       'E = F/q, field due to point charge, dipole, continuous distributions.',               40, 3, 1.5, 2),
  ((select id from c), 'gauss-law',             'Gauss''s Law & Applications',        'Electric flux, Gauss''s law, applications to symmetric distributions.',               45, 4, 1.8, 3),
  ((select id from c), 'electric-potential',    'Electric Potential & Energy',        'Potential due to charges, equipotential surfaces, potential energy.',                 40, 3, 1.5, 4),
  ((select id from c), 'capacitance',           'Capacitors & Capacitance',           'Parallel plate, dielectrics, energy stored, combinations.',                           35, 3, 1.2, 5)
on conflict (chapter_id, slug) do update set name = excluded.name, summary = excluded.summary;

-- PHYSICS: Thermodynamics (5%)
with c as (select id from public.chapters where slug = 'thermodynamics' and subject_id = (select id from public.subjects where slug='physics'))
insert into public.topics (chapter_id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, position) values
  ((select id from c), 'zeroth-and-first-law',  'Zeroth & First Law',                 'Thermal equilibrium, internal energy, heat, work, ΔU = Q − W.',                       35, 2, 1.5, 1),
  ((select id from c), 'thermodynamic-processes','Thermodynamic Processes',           'Isothermal, adiabatic, isobaric, isochoric processes; PV diagrams.',                  40, 3, 1.8, 2),
  ((select id from c), 'second-law-and-entropy','Second Law & Heat Engines',          'Carnot cycle, efficiency, refrigerators, entropy.',                                   45, 4, 1.5, 3)
on conflict (chapter_id, slug) do update set name = excluded.name, summary = excluded.summary;

-- CHEMISTRY: Chemical Bonding (6%)
with c as (select id from public.chapters where slug = 'chemical-bonding' and subject_id = (select id from public.subjects where slug='chemistry'))
insert into public.topics (chapter_id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, position) values
  ((select id from c), 'ionic-and-covalent-bond','Ionic & Covalent Bonds',            'Lewis structures, octet rule, bond formation, polar covalent bonds.',                 35, 2, 1.5, 1),
  ((select id from c), 'vsepr-theory',          'VSEPR Theory',                       'Electron pair geometry vs molecular shape, lone pair repulsion.',                     40, 3, 1.8, 2),
  ((select id from c), 'hybridization',         'Hybridization & Geometry',           'sp, sp², sp³, sp³d, sp³d² hybridization with examples.',                              45, 3, 1.5, 3),
  ((select id from c), 'molecular-orbital',     'Molecular Orbital Theory',           'Bonding & antibonding MOs, bond order, magnetic behaviour.',                          50, 4, 1.2, 4)
on conflict (chapter_id, slug) do update set name = excluded.name, summary = excluded.summary;

-- CHEMISTRY: Organic Basics (3%)
with c as (select id from public.chapters where slug = 'organic-basics' and subject_id = (select id from public.subjects where slug='chemistry'))
insert into public.topics (chapter_id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, position) values
  ((select id from c), 'iupac-nomenclature',    'IUPAC Nomenclature',                 'Systematic naming of hydrocarbons, functional groups, common errors.',                30, 2, 1.0, 1),
  ((select id from c), 'isomerism',             'Isomerism',                          'Structural and stereoisomerism, optical activity, R/S, E/Z.',                         45, 3, 1.5, 2),
  ((select id from c), 'reaction-mechanisms',   'Reaction Mechanisms',                'Inductive, resonance, hyperconjugation effects, intermediates.',                      40, 4, 1.5, 3)
on conflict (chapter_id, slug) do update set name = excluded.name, summary = excluded.summary;

-- CHEMISTRY: Equilibrium (5%)
with c as (select id from public.chapters where slug = 'equilibrium' and subject_id = (select id from public.subjects where slug='chemistry'))
insert into public.topics (chapter_id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, position) values
  ((select id from c), 'chemical-equilibrium',  'Chemical Equilibrium',               'Law of mass action, Kc and Kp, Le Chatelier''s principle.',                           40, 3, 2.0, 1),
  ((select id from c), 'ionic-equilibrium',     'Ionic Equilibrium',                  'Acids and bases, pH, buffer solutions, solubility product.',                          45, 3, 2.0, 2),
  ((select id from c), 'henderson-hasselbalch', 'Buffers & Henderson-Hasselbalch',    'Buffer action, pH calculations, acid-base titrations.',                               30, 3, 1.0, 3)
on conflict (chapter_id, slug) do update set name = excluded.name, summary = excluded.summary;

-- BIOLOGY: Molecular Basis of Inheritance (6%)
with c as (select id from public.chapters where slug = 'molecular-basis-inheritance' and subject_id = (select id from public.subjects where slug='biology'))
insert into public.topics (chapter_id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, position) values
  ((select id from c), 'dna-structure',         'DNA Structure',                      'Watson-Crick model, double helix, base pairing, antiparallel strands.',               30, 2, 1.5, 1),
  ((select id from c), 'dna-replication',       'DNA Replication',                    'Semiconservative, Meselson-Stahl, replication fork, enzymes.',                        40, 3, 1.5, 2),
  ((select id from c), 'transcription',         'Transcription',                      'RNA polymerase, promoters, splicing, post-transcriptional modifications.',            40, 3, 1.5, 3),
  ((select id from c), 'translation',           'Translation & Genetic Code',         'Codons, ribosomes, tRNA, initiation, elongation, termination.',                       45, 4, 1.5, 4),
  ((select id from c), 'gene-regulation',       'Regulation of Gene Expression',      'Lac operon, repression, induction.',                                                  35, 4, 1.0, 5),
  ((select id from c), 'human-genome-project',  'Human Genome Project & DNA Fingerprinting','HGP goals, salient features, VNTR-based fingerprinting.',                       25, 2, 0.8, 6)
on conflict (chapter_id, slug) do update set name = excluded.name, summary = excluded.summary;

-- BIOLOGY: Principles of Inheritance (5%)
with c as (select id from public.chapters where slug = 'principles-of-inheritance' and subject_id = (select id from public.subjects where slug='biology'))
insert into public.topics (chapter_id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, position) values
  ((select id from c), 'mendelian-genetics',    'Mendel''s Laws of Inheritance',      'Law of segregation, independent assortment, dominance, test cross.',                  35, 2, 2.0, 1),
  ((select id from c), 'inheritance-of-blood-groups','Inheritance of Blood Groups',   'ABO system, multiple alleles, Rh factor.',                                            25, 2, 1.0, 2),
  ((select id from c), 'sex-determination',     'Sex Determination',                  'XX/XY, XX/XO, ZW/ZZ, sex-linked inheritance, haemophilia, color blindness.',          30, 3, 1.0, 3),
  ((select id from c), 'chromosomal-disorders', 'Chromosomal Disorders',              'Down syndrome, Klinefelter, Turner syndromes; aneuploidy.',                           25, 2, 1.0, 4)
on conflict (chapter_id, slug) do update set name = excluded.name, summary = excluded.summary;

-- BIOLOGY: Human Reproduction (4%)
with c as (select id from public.chapters where slug = 'human-reproduction' and subject_id = (select id from public.subjects where slug='biology'))
insert into public.topics (chapter_id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, position) values
  ((select id from c), 'male-reproductive-system','Male Reproductive System',         'Testes, accessory glands, spermatogenesis, structure of sperm.',                      30, 2, 1.0, 1),
  ((select id from c), 'female-reproductive-system','Female Reproductive System',     'Ovary, fallopian tube, uterus, oogenesis, structure of ovum.',                        30, 2, 1.0, 2),
  ((select id from c), 'menstrual-cycle',       'Menstrual Cycle',                    'Phases, hormonal control, FSH, LH, estrogen, progesterone.',                          30, 3, 1.2, 3),
  ((select id from c), 'fertilization-implantation','Fertilization & Implantation',   'Capacitation, syngamy, cleavage, blastocyst, implantation.',                          30, 3, 1.0, 4),
  ((select id from c), 'parturition-lactation', 'Pregnancy, Parturition & Lactation', 'Placenta, hCG, oxytocin, milk ejection reflex.',                                      25, 2, 0.8, 5)
on conflict (chapter_id, slug) do update set name = excluded.name, summary = excluded.summary;

-- BIOLOGY: Cell — The Unit of Life (4%)
with c as (select id from public.chapters where slug = 'cell-unit-of-life' and subject_id = (select id from public.subjects where slug='biology'))
insert into public.topics (chapter_id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, position) values
  ((select id from c), 'prokaryotic-vs-eukaryotic','Prokaryotic vs Eukaryotic Cells', 'Comparative structure, examples, distinctive features.',                              25, 1, 1.0, 1),
  ((select id from c), 'cell-membrane',         'Cell Membrane & Transport',          'Fluid mosaic model, passive vs active transport, osmosis.',                           30, 2, 1.2, 2),
  ((select id from c), 'cell-organelles',       'Cell Organelles',                    'Mitochondria, chloroplast, ER, Golgi, lysosomes, ribosomes.',                         40, 2, 1.5, 3),
  ((select id from c), 'nucleus',               'Nucleus & Chromosomes',              'Nuclear envelope, nucleolus, chromatin, types of chromosomes.',                       25, 2, 0.8, 4)
on conflict (chapter_id, slug) do update set name = excluded.name, summary = excluded.summary;

-- =================================================================
-- SEED QUESTIONS (a few per subject, attached to topics)
-- =================================================================
insert into public.questions (topic_id, body, options, correct_option, explanation, difficulty, source)
select t.id,
  q.body,
  q.options::jsonb,
  q.correct_option,
  q.explanation,
  q.difficulty,
  q.source
from public.topics t
join (values
  ('reflection-of-light',
   'A concave mirror has focal length 20 cm. An object is placed 30 cm in front of it. The image distance is:',
   '{"A":"30 cm","B":"60 cm","C":"15 cm","D":"−60 cm"}',
   'B',
   'Using 1/v + 1/u = 1/f with u = −30 cm, f = −20 cm: v = −60 cm (real, inverted).',
   2, 'NEET-2018'),
  ('coulombs-law',
   'Two point charges of +2 µC and −3 µC are 0.3 m apart in vacuum. The magnitude of the force is approximately:',
   '{"A":"0.30 N","B":"0.60 N","C":"0.20 N","D":"0.45 N"}',
   'B',
   'F = kq1q2/r² = 9×10⁹ · 6×10⁻¹² / 0.09 ≈ 0.6 N (attractive).',
   3, 'NEET-2020'),
  ('mendelian-genetics',
   'In a dihybrid cross, the phenotypic ratio in F2 generation according to Mendel''s law of independent assortment is:',
   '{"A":"3:1","B":"1:1:1:1","C":"9:3:3:1","D":"1:2:1"}',
   'C',
   'Independent assortment of two heterozygous traits gives the classic 9:3:3:1 phenotypic ratio.',
   1, 'NEET-2019'),
  ('dna-replication',
   'DNA replication is best described as:',
   '{"A":"Conservative","B":"Semiconservative","C":"Dispersive","D":"None of these"}',
   'B',
   'Meselson and Stahl experimentally proved DNA replicates semiconservatively.',
   1, 'NEET-2017'),
  ('hybridization',
   'The hybridization of carbon in CO₂ is:',
   '{"A":"sp","B":"sp²","C":"sp³","D":"sp³d"}',
   'A',
   'CO₂ is linear with two sigma bonds; carbon uses sp hybridization.',
   2, 'NEET-2021')
) as q(topic_slug, body, options, correct_option, explanation, difficulty, source)
on t.slug = q.topic_slug
where not exists (
  select 1 from public.questions qq where qq.topic_id = t.id and qq.body = q.body
);

-- Tag those questions as PYQs
insert into public.pyqs (question_id, exam_year, exam_name)
select q.id,
  case
    when q.source like 'NEET-%' then substring(q.source from 6)::int
    else 2020
  end,
  'NEET'
from public.questions q
where q.source like 'NEET-%'
  and not exists (select 1 from public.pyqs p where p.question_id = q.id);

-- =================================================================
-- MOCK TESTS (one full + one per subject)
-- =================================================================
insert into public.mock_tests (slug, name, kind, subject_id, duration_minutes, total_questions, description) values
  ('neet-full-mock-1',     'NEET Full Mock #1',     'full',    null, 200, 200, 'Full-length NTA-pattern mock — Physics 45, Chemistry 45, Biology 90.'),
  ('physics-sectional-1',  'Physics Sectional #1',  'subject', (select id from public.subjects where slug='physics'),   60, 45, 'Physics-only sectional mock covering 11th + 12th high-weightage chapters.'),
  ('chemistry-sectional-1','Chemistry Sectional #1','subject', (select id from public.subjects where slug='chemistry'), 60, 45, 'Chemistry-only sectional mock.'),
  ('biology-sectional-1',  'Biology Sectional #1',  'subject', (select id from public.subjects where slug='biology'),   90, 90, 'Biology-only sectional mock (Botany + Zoology).')
on conflict (slug) do update set name = excluded.name, description = excluded.description;
