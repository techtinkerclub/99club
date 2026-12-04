# Full mathematics challenge catalogue — 11+ Centre crosswalk

Audit date: 2026-12-03. Baseline main: b7a832ede0c35000be98b9dbae4a7346efe42a34 (PR #601 merged).

## Scope and evidence

The unfiltered topic sidebar was retrieved from https://11pluscentre.co.uk/topic/magic-squares-numbers/ (same archive navigation as https://11pluscentre.co.uk/topic/geometry/). Age-specific topic lists are corroboration, not a substitute for the unfiltered list. All 117 category entries (17 parents and 100 children) are represented below. Source labels are normalized for readability. Two temperature entries are intentionally retained but route to the same owner. This is a topic taxonomy and first-pass implementation crosswalk, not a claim that all individual examination questions have been inspected. Premium worked answers were not accessed. Use mathematical structures only, not copied wording, artwork or answer sets.

Evidence inspected: assets/99club/custom-curriculum-registry.js, goodies-tools-a.js, goodies-tools-b.js, goodies-angles.js, goodies-statistics-table.js, goodies-statistics-model.js, goodies-number-challenges.js, goodies-sequences.js, goodies-function-machine.js; docs/99club-curriculum-coverage.md, docs/99club-geometry-family-coverage.md, docs/99club/CURRICULUM_COVERAGE_DETAILED.md. G = Goodies interactive/publishing generator or named workbench; W = Custom Worksheet provider or documented family (registry/provider availability does not prove browser assessment). Games = puzzle capability, not necessarily a native Goodies challenge. A named existing provider is evidence of related capability, not complete coverage. Unverified items explicitly require source/generator inspection. Geometry Lab count excludes Coordinates, Geoboard and other widgets.

## Delivery order

1. Finish geometry, including cross-widget geometry: coordinate polygons and rotated squares, reflected polygon area, composite regions, exact dissection and finite tetromino tiling, clock angles, gear turns, 3D nets/rotations/packing/reverse cuboid and spatial reasoning. Reconcile #588, #589, #590, #571 and geometry roadmap; do not mark these done based on broad category coverage. 
2. Data & statistics: inventory each existing representation and generator, add original contextual families, missing statistics and Venn/set reasoning; then probability. Timetables and cross-topic data questions route to the same dataset model.
3. Measurement, time, money and applied ratio (including recipe and scale), then number, arithmetic, fractions/decimals/percentages, sequences and algebra. Word problems run across each phase, not a final bolt-on. Exact order after data is a planning proposal, not a restriction on dependencies.

## Authoring and acceptance contract

- Separate mathematical structure, generated constraints, response, presentation and language. Preserve exact answer, units, meaning, valid diagrams and reproducible saved variants. Difficulty varies mathematics, not just text.
- For new story families target at least 16 genuinely distinct authored stems spanning several sentence structures and contexts; aim for 24+ on broad families. Existing eight-variant families remain useful, but grow their wording banks progressively. Not a mechanical synonym swap or arbitrary name/item substitution. Include concise direct, natural narrative, reverse reasoning, compare/explain and multi-step forms where the mathematical model supports them. Read every authored stem for grammar, age fit and mathematical truth; no unnecessary reading barriers.
- Use canonical ownership and tags; no duplicate algorithms across topics. Keep KS1/KS2 and optional enrichment separate. Accept equivalent fractions, unordered coordinate sets or other valid alternatives where appropriate. Never require a particular method when another valid one works.
- Require independent mathematical oracle, seeded cases at each level, wording/units checks, valid distractors, feasible/unique answers unless explicitly open-ended, teacher explanations, no answer leakage, live assessment, previous/next, tools and saved attempts, current/batch/mixed/replacement and print pupil/teacher separation. Retain clipping and legibility gates. Do not represent illustrative screenshots or automated success as manual classroom/touch/physical-print signoff.
- Use a per-family ledger with stable ID, topic tags, owner widget, age, mathematical constraints, prompt variant count, response form, existing/partial/new status, PR/test evidence, remaining manual validation. Record every source archive problem structure inspected, using abstract descriptions only, and reconcile it to the ledger before claiming domain closure.

## Topic-by-topic crosswalk

### Numbers

Parent mapping: Number & place value / Factors / Maths Canvas / Games. Extend from direct fluency to constrained multi-step number reasoning.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Reading and writing numbers | W number_words; G place-value/read-number | Dictation-style, digit constraints, reverse descriptions. |
| Ordering and comparing numbers | W compare_numbers; G Maths Canvas compare-values | Sort lists, mixed signs/decimals, inequality chains. |
| HCF and LCM | G factors/hcf,lcm | Reverse HCF/LCM; synchronised events; explain feasibility. |
| Place value | G place-value/digit-value,build-number,zero-placeholder | Digit swap/change, range restrictions, decimal positions. |
| Multiples | W multiple_check; G hundred-square/mark-rule | Common multiples within intervals; excluded multiples. |
| Prime numbers | G factors/prime-or-composite,explain-prime | Prime sums/products, constraints, proof by factor pairs. |
| Magic squares | Games sum grids / arithmetic puzzles (specific magic-square parity unverified) | Magic constant, missing cells, uniqueness and impossibility. |
| Cube numbers | W cube | Recognise and reverse cubes, cube sums, spatial connections. |
| Even and odd numbers | W odd_even | Parity of sums/products and constrained digit arrangements. |
| Factors | G factors/missing-factor,common-factors; W factor_pairs | Enumerate all possibilities and reverse factor counts. |
| Square numbers | W square | Between squares, missing root, square arrangements. |
| Negative numbers | W negative_numbers; number line; temperature_interval | Cross-zero changes, journeys, ordering and differences. |
| BIDMAS/BODMAS | W bodmas; G Maths Canvas/order-of-operations | Insert brackets/operators, equivalent expressions, unique solutions. |
| Rounding and estimating | W rounding_whole,decimal_rounding,estimate_calculation | Reverse rounding intervals; compare estimates, error bounds as enrichment. |
| Counting | W number_sequences; G hundred-square | Counting structured arrangements, inclusive endpoints. |
| Palindromes | Gap: no dedicated generator established | Digit constraints, next palindrome, count and enumerate. |
| Powers and roots | W square,cube,square_root,powers_of_10 | Powers beyond squares/cubes and exact roots (enrichment). |
| Prime factors | G factors workbench; dedicated prime-factor generator unverified | Prime factor trees, product reconstruction, uniqueness. |
| Roman numerals | W roman_numerals; G clock/roman-read | Conversion both ways, ordering, dates and error spotting. |
| Triangular numbers | G sequences; triangular-number specific family unverified | Dot patterns, nth triangular number and reverse lookup. |
| Partitioning | W partition_number; G place-value/non-standard | Multiple valid decompositions and regrouping. |
| Counting on and back | W number_sequences; G hundred-square | Multi-step movements, unknown start, mixed steps. |
| Number lines | G number-line modules; W number_line_visuals | Missing intervals, fractional/negative scales, reverse journeys. |

### Four operations

Parent mapping: Maths Canvas / Written Methods / Bar Model / Array Builder. Direct operations exist; build richer problem structures.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Addition | W addition,multidigit_add_subtract; G Maths Canvas/missing-result | Unknown addend, comparative totals, missing digits, context. |
| Subtraction | W subtraction,add_sub_missing; G bar-model/compare-difference | Change, difference, complement, missing starting value. |
| Multiplication | W multiply,multidigit_multiply; G arrays and multiplication-grid | Scaling, grouping, product constraints, multi-step applications. |
| Division | W divide,division_remainders,long_division; G arrays/related-division | Sharing vs grouping, rounding remainders appropriately, inverse problems. |

### Fractions

Parent mapping: Fraction Wall / FDP / Bar Model / Custom Worksheet. Represent fraction quantities and operations; connect representations.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Fraction arithmetic | W fraction_add_subtract,fraction_multiply,fraction_divide_whole | Mixed numbers, missing operands, multi-step quantities; divide by fractions opt-in. |
| Fraction shading | W fraction_diagrams; G fraction-wall; Geometry linked-radial-fraction | Unequal-looking equal areas, composite regions, inverse shading. |
| Other fraction questions | W fraction_of,equivalent_fractions,simplify_fractions,mixed_improper | Find whole from part, fraction of remaining amount, ratio links. |

### Decimals

Parent mapping: Place Value / Maths Canvas / Written Methods / FDP. Decimal fluency available, contextual depth incomplete.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Decimal arithmetic | W decimal_add_subtract,decimal_multiply,decimal_divide | Reverse quantities, money/measure contexts, decimal × decimal as appropriate. |
| Other decimal questions | W decimal_place_value,decimal_compare,decimal_rounding,decimal_scale | Digit puzzles, bounds, decimal sequences, missing digit. |

### Percentages

Parent mapping: FDP / Bar Model / Maths Canvas. Direct percentages and reverse geometry percentages exist.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Common percentage calculations | W percentage_of; G fdp/build-percentage | Percentage of amount, find original/percentage, nonstandard amounts. |
| Percentage increase and decrease | W percentage_reasoning (provider); Geometry linked-reverse-area-percent is related, not general change | Discounts, increases, reverse change, successive changes opt-in. |

### FDP

Parent mapping: FDP workbench / Fraction Wall. Conversions and comparison; link all three representations.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Ordering and comparing FDP | W fraction_decimal_percent,percentage_compare; G fdp/to-decimal,to-percentage | Order mixed forms, locate on line, exact equivalence and distractors. |

### Money

Parent mapping: Money workbench / Bar Model / Written Methods. Existing coin/amount/change tasks; broaden applied financial arithmetic.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Money calculations | G money/count-total,find-change,split-change,exchange-fewest; W money | Receipts, budgets, deals, unit prices, reverse totals, change, exact coin combinations. |

### Number patterns and sequences

Parent mapping: Sequences / Function Machines / Hundred Square. Direct pattern tasks; constrain ambiguous rule discovery.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Nth rule | G function-machine/sequence,rule; W algebra_sequences | Position to term, term to position, missing coefficients; nonlinear patterns optional. |

### Time

Parent mapping: Clock / Data & Graphs / Worksheet. Existing clocks, durations and timetables.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Calendar calculations | W calendar_facts,calendar_reasoning_visual | Leap years, inclusive day counts, dates crossing months and years. |
| Time calculations | G clock/elapsed-forward,two-elapsed,two-midnight; W time_duration,time_conversion | Reverse time, crossing midnight, durations, clock angles and mirrored clock reading. |

### Probability

Parent mapping: Randomiser / future Data probability workbench. Randomiser exists; dedicated assessed probability families not established. Add sample spaces, equally likely outcomes, complements, likelihood comparisons, experimental vs theoretical frequency, two-step outcomes opt-in.

### Ratio and proportion

Parent mapping: Bar Model / Function Machines / FDP / Measurement. W ratio_missing,ratio_share,scale_factor,unit_rate; broaden contexts and reverse calculations.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Recipe problems | W ratio_missing,unit_rate are prerequisites; dedicated recipes not established | Scale servings, missing ingredient, limiting ingredient, compare recipes. |
| Scale drawings and models | Geometry scale transformation/measurement demonstrations; W scale_factor | Plan distances, reverse scale, units, area scale, calibrated drawing. |

### Statistics

Parent mapping: Data & Graphs / Custom Worksheet graph providers. G statistics-table: eight representations; data work package immediately after geometry.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Tables | G table/read,total,difference,combined,complete | Two-way tables, missing totals, linked questions, comparison, infer constraints. |
| Mean, median, mode and range | G mean,mean-missing,range; W mean,mean_cards,mean_reasoning | Median odd/even, ties/no mode, missing value constraints, changed mean, appropriateness. |
| Bar graphs | G bar/read,read-scale,combined,complete; W bar_charts | Grouped/stacked bars, scale selection, inverse totals, comparisons and misleading graphs. |
| Venn diagrams | Gap: no dedicated assessed Venn generator established | Two/three sets, intersection, union, neither, inclusive/exclusive language, count and classify. |
| Pictograms | G pictogram/symbols,read,complete; W data_diagrams | Partial symbols, unknown keys, reverse totals, construct/interpret with explicit key. |
| Pie charts | G pie/angle,percent,pie-fraction,pie-build; W pie_charts_y6 | Hide counts when inferred, reverse total, missing sector, compare charts with different totals. |
| Line graphs | G line/change,read-scale,combined,complete; W line_graphs,time_graphs | Real ordered time series, irregular time spacing, interpolation only when justified, multiple series. |
| Tally charts | G tally/read,complete; W tally_charts | Raw observations to tallies, corrections, grouped frequency and cross-representation. |

### Geometry

Parent mapping: Geometry Lab / Coordinates / Geoboard / Clock / Custom Worksheet. 184 Geometry Lab families plus other widgets; finish geometry before data.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Polygons | G angles/regular,polygon-sum,linked-radial-fraction; geoboard properties | Composite coordinate polygons, linked area and dissection. |
| Reflection | G coordinates/reflect-axis; geoboard/reflect-vertical,reflect-horizontal,reflect-diagonal | Reflect a whole triangle and calculate its preserved area (`coordinate-reflected-triangle-area`, 16 stems, PR #604 merged). Inverse mirror line (`coordinate-infer-mirror`, 16 stems, PR #605 merged) uses corresponding vertices to infer x = k or y = k. Offset quadrilateral reflections and ordered rotation/translation are implemented on the development branch (`coordinate-reflected-quadrilateral`, `coordinate-rotate-translate`, 16 stems each, PR #606 merged). |
| Squares | G angles/build-square,build-square-diagonal,linked-nested-squares; geoboard | Tilted square with three consecutive vertices (`coordinate-tilted-square`, 16 stems, PR #603 merged); centre-and-vertex square (`coordinate-square-centre`, 16 stems, PR #604 merged) uses order-independent coordinate-set assessment. |
| Position and direction | G angles/route-direction,route-compass-turn; coordinates | Multi-leg routes, inverse directions, gears and clock turns. |
| Triangles | G angles/build-sss,triangle-type,linked-crossed-triangles,linked-triangle-angle-ratio | Linked classification and calculation, multi-region dissection, exact geometry. |
| Cubes and cuboids | W volume,same_volume_cuboids; shape-property providers | 3D views, unit cube stacks, packing, reverse dimensions from face areas. |
| Coordinates | G coordinates/read-coordinate,coordinate-midpoint,coordinate-rectangle-corner | Rotated squares and missing vertices implemented; composite L-shaped coordinate regions (`coordinate-composite-region`, 16 stems, PR #605 merged); offset quadrilateral reflections and ordered rigid transformations are implemented in PR #606. |
| Symmetry | G geoboard/symmetry-axis-all,symmetry-complete-half,symmetry-shade-partial | Multi-axis completion, missing cells, symmetry constraints. |
| Shape properties (edges, faces, vertices, names) | W shape_properties,visual_shape_properties; G angles/shape-family | 3D properties, classify by multiple constraints, identify possible/impossible shapes. |
| Rectangles | G angles/linked-rectangle-packing-mixed,linked-rectangle-algebra | Reverse dimensions, compound arrangements, alternative packing proofs. |
| Angles | G angles extensive inventory including ratio and overlapping shapes | Clock-hand and gear angles, remaining linked problems; audit live tool behaviour. |
| Rotational symmetry | G angles shapeSymmetry teaching model; W visual shape providers | Independent assessed orders and minimal angles across arbitrary generated shapes. |
| Circles | G angles/circle-part,circle-radius,circle-diameter and opt-in circle theorems | Circle/rectangle packing and original composite circle contexts. |
| Nets | W shape_nets,cube_net_reasoning (partial registry) | Labelled faces, all 24 proper rotations, fold adjacency/opposites, no assumed dice convention. |
| 2D shapes | G angles/shape-family,geometry-reasoning; geoboard build/cut | Finite T-tetromino tiling, dissection, arrangement and possible/impossible proofs. |
| Rotation | G geoboard/rotate-quarter,rotate-half,rotate-centre-quarter | Coordinate rotation with missing points and inverse centre. |
| 3D shapes | W visual_shape_properties,shape_properties; no dedicated native 3D lab established | Shared 3D model, fold nets, projections, block packing, complementary sloped solids. |
| Translations and resizing | G coordinates/translate-point; geoboard/enlarge-draw,enlarge-centre,transform-two-step | Compound coordinate transformations and invariant area/perimeter. |
| Spatial reasoning | G geoboard cut families; Games visual reasoning; W shape_nets | Tetromino tiling, physical rotations, orthographic views and exact occupancy. |

### Measurement

Parent mapping: Measurement / Geometry Lab / Clock / Money / Data. Direct measurement and conversions; widen applied and multi-step tasks.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Scale readings and number lines | G measurement/read-mark,place-mark; number line | Unknown interval, partial scales, jug and mass scales, negative values. |
| Area | G angles and geoboard/find-area; W area,triangle_area | Reverse dimensions, irregular and composite figures, area units and packing. |
| Perimeter | G angles/linked-boundary-posts; geoboard/find-perimeter; W perimeter | Open/closed paths, internal shared edges, constrained perimeter. |
| Length and distance | G measurement/measure-line,distance-between; Geometry route-distance | Map routes, unit changes, remaining distance, exact scale. |
| Conversions | W metric_conversion,imperial_conversion; G measurement/cm-to-mm | Combined units, inverse conversions, squared/cubed units, practical rounding. |
| Volume and capacity | W volume,same_volume_cuboids; measure_diagrams provider | Water displacement, fill levels, capacity/volume units, reverse volume, 3D packing. |
| Mass and weight | W measure_compare,balance_scales; G balance workbench | Read scales, mixed units, missing masses, weights with packaging. |
| Compound shapes | G angles/linked-l-area,linked-frame-area; geoboard cut families | Multi-step area/perimeter, holes, dissection, curved enrichment. |
| Temperature | W temperature_interval; G measurement/scale reading related | Thermometer visuals, changes across zero, data time-series. |

### Important topics

Parent mapping: Cross-domain routing, not a duplicate widget. Route the source site's miscellaneous grouping to the mathematical owner.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Temperature | Same mapping as Measurement/Temperature | Share generator and cross-tag. |
| Bus/train timetables | G statistics-table/timetable/time-read,time-elapsed,time-complete; W timetable_reasoning | Connections, arrive-by, wait time, overnight, missing values. |
| Age problems | W simple_algebra; G function-machine and bar-model prerequisites | Age differences, past/future ratios, uniquely solvable constraints. |
| Distance, speed and time | W unit_rate,time_duration; G measurement and clock prerequisites | Average speed, reverse time/distance, mixed units and multi-leg trips; appropriate extension. |
| Currency conversions | G money; W unit_rate prerequisites; dedicated exchange-rate generator unverified | Given fictional/stated exchange rates, conversion both ways, change, fees optional. |

### Algebra

Parent mapping: Function Machines / Equation Balance / Maths Canvas. Keep primary missing-number algebra distinct from formal extension.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Function machines | G function-machine/output,input,constant,operation,reverse,table | Unknown two-step rule, inverse operations, signed and fractional extension. |
| Linear equations | W simple_algebra; G balance; Geometry linked-rectangle-algebra | One/two-step equations, both sides, exact integer solutions; formal opt-in. |
| Algebraic equations | W equation_pairs,formula_substitution; G function-machine/pairs | Unknown quantities, contextual equations; domain constraints. |
| Substitution | W formula_substitution; G function-machine/formula | Multi-variable formulae, order, reverse substitution. |
| Simultaneous equations | G function-machine/pairs,pairs-all handles one constraint only | Two independent equations, unique/no/infinite solution cases opt-in. |
| Simplifying expressions | W equivalent expression reasoning providers; dedicated symbolic generator unverified | Collect like terms, expand simple brackets, equivalence/error spotting opt-in. |
| Factorials | Gap: dedicated factorial family not established | Small factorials and arrangement counts as opt-in enrichment. |

### Word problems

Parent mapping: Shared contextual question engine / owner widget / Custom Worksheet. Existing isolated stories and structured reasoning; no claim of comprehensive bank.

| Sidebar topic | Current evidence / capability | Expansion or gap |
|---|---|---|
| Time word problems | Clock, Data timetable and W time_duration | Reverse schedules, multi-event journeys, durations. |
| Multi-level word problems | G linked geometry and statistics/combined; W structured reasoning | Multi-step dependency graph with independently checkable parts. |
| Four operations word problems | G bar-model; W arithmetic providers | Join/separate, compare, equal groups, remainder choices and mixed operations. |
| Logical reasoning | Games deduction / number logic; W custom-reasoning; geometry reasoning | Truth tables, ordered constraints, possible/impossible, proof/counterexample. |
| Fraction word problems | G fraction-wall and bar-model; W fraction_of,fraction_reasoning | Remaining fraction, repeated fractions, inverse whole. |
| Measurement word problems | G measurement/angles; W measure_diagrams,metric_conversion | Realistic dimensions, conversion, area/capacity and reverse constraints. |
| Algebraic word problems | G function-machine/balance; W simple_algebra | Translate narrative to equation; bounded solutions; separate formal enrichment. |
| Money word problems | G money; W money_multi_step provider | Budget, unit prices, discounts, receipts, compare costs. |
| Permutations and combinations | G function-machine/pairs-all; Games deduction prerequisites | Systematic enumeration, ordered/unordered selections, repeated options, uniqueness. |
| Percentage word problems | G FDP; W percentage_reasoning; Geometry reverse area percent | Original amount, percentage change, reverse discounts and multi-step problems. |
| Decimal word problems | W decimal arithmetic; G place-value,measurement,money | Precision, rounding, realistic decimal quantities and exact units. |

## Data work package: definition of done

Current native statistics representations: table, tally, pictogram, block, bar, line, pie, timetable. Current types include read/total/difference/range/mean/rank/mean-missing/combined/complete, read-scale and change where applicable, pie angle/percent/fraction/build and timetable read/elapsed/complete. Current ordinary random contexts are five category datasets (fruit, travel, loans, stalls, colours), so the wording and semantic-data expansion is significant. Do not treat a line between unordered categories as a valid time series. Build typed dataset schemas for categorical, ordered-time, raw numeric samples, grouped/two-way tables, set membership and timetable; graph and question must share the same frozen data. Verify whether pie legends reveal counts for inference tasks. Add contextually valid units, scale intervals, rounding, ties and missing values. Include dataset and chart construction, reconstruction, linked multi-part questions, comparative/interpretive questions and evidence-based conclusions. Audit all eight sidebar statistics children against publicly visible question structures before closing statistics, then probability. 

## Coordinate geometry implementation ledger

| Family | Owner | Scope | Authored stems | Assessment and evidence | Remaining work |
|---|---|---|---:|---|---|
| coordinate-tilted-square | Coordinates | First and four quadrants | 16 | PR #603 merged; 512 seeded geometry checks, live coordinate pair assessment, reveal/history and teacher-only completion | Manual touch/print review |
| coordinate-square-centre | Coordinates | First and four quadrants | 16 | PR #604 merged; 512 seeded cases, six permutations of each three-point set, exact perpendicular/equal sides and shared centre, live assessment and teacher-only completion | Manual touch/print review |
| coordinate-reflected-triangle-area | Coordinates | Four quadrants | 16 | PR #604 merged; 256 seeded cases, exact reflection, independent shoelace area, six permutations and distinct area field | General reflected polygons and combined transformations; manual touch/print review |
| coordinate-composite-region | Coordinates | First and four quadrants | 16 | PR #605 merged; 512 seeded cases, independent cell occupancy and edge-length perimeter, concavity, teacher-only partition, separate numeric answers | General compound regions; manual touch/print review |
| coordinate-infer-mirror | Coordinates | First and four quadrants | 16 | PR #605 merged; 512 seeded cases, exact unique mirror equation, four distinct options, live and teacher-only mirror overlay | General polygon and multi-step transformations; manual touch/print review |
| coordinate-reflected-quadrilateral | Coordinates | First and four quadrants | 16 | PR #606 merged; 512 seeded cases, offset reflections, all 24 answer permutations, independent area and congruence | Manual touch/print review |
| coordinate-rotate-translate | Coordinates | Four quadrants | 16 | PR #606 merged; 256 seeded cases, signed quarter-turns and ordered translations, all 24 answer permutations, independent area and congruence | Manual touch/print review |

The shared coordinate-set response accepts distinct integer coordinate pairs in arbitrary order; it rejects duplicates and malformed notation, preserves x/y association, and optionally assesses an additional independent numeric area response. No order is imposed by the solution key.

## Exact tiling and packing ledger

| Family | Owner | Authored stems | Evidence | Remaining |
|---|---|---:|---|---|
| linked-tetromino-repeat | Geometry Lab | 16 | PR #607 merged; every generated rectangle is tiled by translations of an exact 4 × 4 construction, independently checked unit-cell occupancy and T adjacency | Manual print/touch review; optional interactive tile manipulation |
| linked-tetromino-strip | Geometry Lab | 16 | PR #607 merged; valid alternating placement and proof via nonadjacent centre columns, independently checked by exhaustive memoised occupancy search | Manual print/touch review; optional interactive tile manipulation |

The narrow strip deliberately distinguishes the area-only upper bound from a constructive maximum. Area divisibility alone is not a tiling proof. These reasoning tasks reuse the Geometry Lab renderer and assessment; they do not introduce a draggable tile-placement editor. The existing Geoboard cutting families remain the owner for actual geometric cuts.

## Clock geometry and rotational ratios ledger

| Family | Owner | Authored stems | Assessment and evidence | Remaining |
|---|---|---:|---|---|
| clock-angle-pair | Clock & time | 16 | PR #608 merged after Fast QA #1820; 256 seeded cases, independent vector angle oracle; smaller/reflex angles including half-degrees; exact continuous hour hand, live assessment and teacher-only arc | Manual touch/print review |
| clock-minute-hand-turn | Clock & time | 16 | PR #608 merged after Fast QA #1820; 256 seeded cases, clockwise/anticlockwise rotation of minute ray with hour ray explicitly fixed; independent angle oracle and teacher-only rotated ray | Manual touch/print review |
| linked-gear-train | Geometry Lab | 16 | PR #608 merged after Fast QA #1820; 72 seeded cases, exact tooth-pitch conservation across two external meshes, integer total rotations and proportional schematic pitch circles | Direction explanation assessed by teacher; manual touch/print review |

A frozen clock geometry task is not an elapsed-time task. A gear train diagram is a pitch-circle schematic, not a mechanical CAD/tooth profile; direction reasoning is explicitly requested but the three numeric fields assess tooth pitches and total angles. Real-time clock angle geometry uses 0.5° per minute for the hour hand and 6° per minute for the minute hand.

## Cuboid geometry ledger

| Family | Owner | Authored stems | Assessment and evidence | Remaining |
|---|---|---:|---|---|
| linked-cuboid-face-areas | Geometry Lab | 16 | PR #609 merged after Fast QA #1823; 72 seeded cases; adjacent face areas and common edge determine missing height and depth, volume and six-face surface area. Distinct length, area and volume units. Schematic intentionally not to scale. | Family-specific live assessment, save/reopen, print and touch review |
| linked-cuboid-packing | Geometry Lab | 16 | PR #609 merged after Fast QA #1823; 72 seeded cases; enumerate nonoverlapping in-bounds unit-cell occupancy for each of six uniform grid orientations; compare initial and best count and unused volume. | Family-specific live assessment, save/reopen, print and touch review |

Packing is restricted to a single regular axis-aligned grid; the maximum is not an unrestricted mixed-orientation packing result. The two new challenges use the existing multi-part geometry assessment and schematic face diagrams, not a manipulable 3D workbench. Cube net folding, face orientation, 3D projections and mixed-orientation packing remain distinct open work.

## Cube net folding ledger

| Family | Owner | Authored stems | Assessment and evidence | Remaining |
|---|---|---:|---|---|
| linked-cube-net-opposites | Geometry Lab | 16 | PR #610 merged after Fast QA #1825; 72 seeded labelled nets; opposite faces determined by signed 3D normals, checked independently by unit-cube vertex embedding | Physical folding, live marking/save/reopen and manual print/touch acceptance |
| linked-cube-net-choice | Geometry Lab | 16 | PR #610 merged after Fast QA #1825; 72 seeded valid/invalid pairs, randomly assigned diagram position and arbitrary distinct labels; only teacher reveals valid diagram and opposite pairs | Physical folding, live marking/save/reopen and manual print/touch acceptance |

The complete free-hexomino catalogue contains 35 arrangements, including exactly 11 cube nets. All eight planar rotations/reflections of every arrangement are checked against an independent vertex-based folding oracle (280 cases); valid nets cover all six cube planes exactly once. No standard dice-numbering convention is assumed. These are static net reasoning challenges, not an interactive folding simulator. The next spatial work covers proper 3D rotations, orthographic projections and hidden cubes.

## Cube rotations and spatial projections ledger

| Family | Owner | Authored stems | Assessment and evidence | Remaining |
|---|---|---:|---|---|
| linked-cube-rotations | Geometry Lab | 16 | Pending CI; 72 seeded tasks with one to three quarter rolls and arbitrary labels; independent signed-vector oracle verifies the complete group of 24 proper cube rotations and opposite-face preservation | Live marking, save/reopen, print and touch review |
| linked-cube-stack-views | Geometry Lab | 16 | Pending CI; 72 seeded height plans with independent unit-cell projection sets checking total volume and front/right silhouette areas | Live marking, save/reopen, print and touch review |
| linked-cube-stack-hidden | Geometry Lab | 16 | Pending CI; 72 seeded supported stacks, with generated axonometric faces and a labelled height plan ensuring unique cube counts; independent unit-cell sets verify total, top-view squares and cubes below column tops | Axonometric occlusion and print visual review, live marking/save-reopen and touch acceptance |

The front of each plan is its bottom edge. A height plan records all columns, including empty cells, with no unsupported cubes or vertical gaps. These tasks assess projection counts and reconstruction, not freehand drawing of projections or unrestricted inference of hidden cubes from an ambiguous illustration. Rotations preserve the fixed viewing directions; arbitrary face labels avoid standard dice assumptions. Remaining spatial work includes minimum/maximum reconstruction from incomplete orthographic evidence, direct view recognition and mixed-orientation packing.
