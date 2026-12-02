# SATs 2D geometry source crosswalk — initial G7 review

Source: `question_types.csv`, 30 November 2026 extraction, 130 distinct structures, of which 93 are 2D geometry. The 17 Coordinate Grid, 12 3D geometry and 8 cross-curricular structures are deliberately excluded. Baseline: `dcdb9c19df15a248a9b44f9d2c3a8e79df3304d6` (`main` after PR #500). The source taxonomy's problem types and response modes are retained; source examples identify the paper/question/page. This is a catalogue-level mapping, **not** a source-diagram or mark-scheme verification, and no row is signed off by this document.

## Status definitions

- Direct candidate: a named generated family addresses the central mathematical demand; confirm actual prompt, variants, response contract, diagram and stage before acceptance.
- Partial: existing capability covers some of the demand but a distinct task or assessment variant remains.
- Gap candidate: no specific matching generated family identified in the reviewed Angles & geometry / Geoboard catalogues; verify other widgets before implementing.
- Cross-widget review: deliberately routed to another Studio workstream; not assumed implemented.

Initial totals: 42 partial, 14 direct candidate, 32 gap candidate, 5 cross-widget review.

## Source-to-Studio mapping

| Source ID | Source problem structure | Response mode | Source example(s) | Initial status | Candidate family | Remaining review / work |
|---|---|---|---|---|---|---|---|
| angle-counterexample | Disprove universal claim about doubling an acute angle | Explanation | 2019-paper-3 Q13 (PDF p13) | Partial | geometry-reasoning | Check exact acute-angle doubling claim and counterexample route. |
| angles-around-point | Calculate missing angle around a point containing right-angle and given sectors | Numeric + working | 2013-test-b Q21 (PDF p19) | Direct candidate | point | Verify sectors include explicit right angle and reflex variant. |
| axes-complement-opposite | Calculate angle to horizontal axis from angle to vertical axis across the origin | Numeric | 2026-paper-2 Q18 (PDF p17) | Direct candidate | linked-axes-complement | Perpendicular-line complement and opposite angle. |
| isosceles-base-angle | Infer equal base angles of an isosceles triangle from apex angle | Numeric | 2005-test-b Q21 (PDF p17) | Direct candidate | isosceles-angle; linked-isosceles | Equal base angles from apex. |
| rectangle-diagonal-angles | Find angles around a diagonal of a rectangle using perpendicular and parallel sides | Numeric multipart | 2015-test-a Q20 (PDF p19) | Partial | rectangle; linked-parallelogram-angles | Add primary multipart rectangle-diagonal variant. |
| rhombus-parallelogram-packing-angles | Find rhombus angle from a packing of four identical parallelograms and one rhombus | Numeric + working | 2025-paper-3 Q22 (PDF p22) | Direct candidate | linked-rhombus-packing | Four congruent parallelograms around rhombus. |
| right-isosceles-exterior | Find base and exterior angles of right-angled isosceles triangle | Numeric multipart | 2026-paper-3 Q20 (PDF p21) | Direct candidate | linked-right-isosceles-exterior | Right apex is among generated variants; verify coverage frequency. |
| right-triangle-exterior | Calculate interior and exterior angles of a right triangle on an extended baseline | Numeric multipart | 2002-test-a Q23 (PDF p18) | Partial | triangle; linked-isosceles | General right triangle, not just isosceles. |
| straight-plus-right | Find an unknown angle on a straight line containing a right angle and another labelled angle | Numeric | 2009-test-b Q18 (PDF p17) | Partial | straight | Explicit right-angle sector in straight-line reasoning. |
| triangle-in-rectangle-angles | Calculate missing angles using triangle and rectangular boundaries | Numeric + working | 2001-test-b Q26 (PDF p19) \| 2016-sample-paper-2 Q15 (PDF p16) \| 2022-paper-2 Q24 (PDF p21) | Partial | rectangle; triangle | Combined boundary/triangle reasoning needed. |
| vertical-angle-quad | Use vertically opposite angles and two right angles of a quadrilateral to find remaining angle | Numeric multipart | 2016-paper-2 Q17 (PDF p19) | Partial | opposite; quadrilateral | Link vertical and quadrilateral angle steps. |
| angle-estimate-right | Choose angle closest in size to a right angle | Choice | 2025-paper-2 Q1 (PDF p4) | Partial | right; estimate; compare | Select closest to 90 degrees among several candidates. |
| angle-select | Identify angles smaller/larger than a right angle or acute/obtuse angles on diagrams | Multi-select | 2009-test-b Q3 (PDF p5) \| 2011-test-b Q9 (PDF p10) \| 2014-test-a Q8 (PDF p10) \| 2016-paper-3 Q7 (PDF p10) | Partial | classify; right | Multiple selections on distinct labelled openings. |
| circle-fraction-angle | Infer angle from a stated fraction of a complete circle | Numeric | 2001-test-a Q13 (PDF p10) | Gap candidate | — | Fraction of full circle to degrees, no arc-length formula. |
| right-angle-count | Count right angles in each shape | Numeric multipart | 2015-test-b Q5 (PDF p6) | Partial | right-count | Multiple shapes and independent answers. |
| area-perimeter-compare | Compare grid shapes by area, perimeter and/or symmetry | Numeric / selection | 2011-test-a Q13 (PDF p13) \| 2012-test-a Q13 (PDF p13) | Partial | geoboard:perimeter-area; perimeter-same-area; area-same-perimeter | Compare several grid figures and symmetry. |
| equal-perimeter-different-area | Use equal perimeter of two different regular shapes to find area of one | Numeric + working | 2019-paper-2 Q17 (PDF p16) | Partial | area-same-perimeter; linked-joined-squares | Equal perimeter across different regular shape types. |
| tiles-large-rectangle | Find area and perimeter of a larger rectangle composed of identical smaller rectangles | Numeric multipart | 2009-test-a Q20 (PDF p19) | Gap candidate | — | Repeated identical tiles, infer outer dimensions. |
| area-perimeter-dual-draw | Draw shape satisfying both target area and perimeter on a regular tessellation | Drawing, multiple valid answers | 2007-test-a Q14 (PDF p14) | Partial | geoboard:build-area | Simultaneous exact area and perimeter construction. |
| bisect-area-line | Join two marked points to divide a square into equal areas | Drawing, multiple valid answers | 2012-test-a Q8 (PDF p9) | Gap candidate | — | Partition square into equal area using a straight segment. |
| complete-area-parallelogram | Complete a parallelogram from a given side to meet target area | Drawing, multiple valid answers | 2001-test-a Q25 (PDF p19) | Partial | build-parallelogram; geoboard:build-area | Preserve given side, accept any valid parallelogram with target area. |
| equal-area-rectangle | Draw a rectangle having equal area to a shaded non-rectangular reference | Drawing, multiple valid answers | 2000-test-b-part-2 Q11 (PDF p2) \| 2006-test-b Q15 (PDF p13) \| 2026-paper-2 Q8 (PDF p10) | Direct candidate | geoboard:equal-area-rectangle | Different source shapes, any valid rectangle. |
| area-difference-two-tiles | Calculate area difference when rectangle dimensions change relative to a square | Numeric + working | 2017-paper-3 Q20 (PDF p19) | Partial | area-same-perimeter; linked-joined-squares | Rectangle dimensions relative to square, difference of areas. |
| equal-area-match | Match different shapes of equal area or identify the odd area | Matching / choice | 2002-test-a Q5 (PDF p7) \| 2016-paper-3 Q17 (PDF p19) | Partial | area-same-base; geoboard:find-area | Choose all equal-area figures, not merely calculate one. |
| grid-area | Find area of an irregular grid shape or enclosed ungridded region bounded by unit squares | Numeric | 2005-test-b Q12 (PDF p11) \| 2012-test-b Q18 (PDF p18) \| 2013-test-b Q10 (PDF p11) | Direct candidate | geoboard:find-area | Irregular unit-grid polygon area. |
| hexagon-area-fraction | Derive shaded fraction of a regular hexagon using related triangle areas | Fraction + reasoning | 2023-paper-2 Q22 (PDF p19) | Gap candidate | — | Regular hexagon shaded fraction via equal-area triangles. |
| l-area | Calculate area of a rectilinear composite from labelled lengths | Numeric + working | 2002-test-b Q22 (PDF p19) | Direct candidate | linked-l-area | Rectilinear composite with missing length. |
| rectangle-minus-triangle | Calculate shaded area of rectangle with interior triangular cutout | Numeric + working | 2026-paper-3 Q21 (PDF p22) | Direct candidate | linked-shaded-triangle-hole | Rectangle minus interior right triangle. |
| shaded-square-subtraction | Compute shaded area by subtracting a smaller square from a larger square with proportional sides | Numeric + working | 2007-test-b Q26 (PDF p22) | Partial | linked-frame-area; linked-joined-squares | Proportional nested square area subtraction. |
| arc-fraction-length | Find length of an indicated portion of circumference from total circumference | Numeric | 2022-paper-2 Q19 (PDF p16) | Partial | circle-arc-length | Primary fraction of given circumference, not π formula. |
| circle-parts-identify | Match radius, diameter and circumference to marked diagram lines | Matching | 2023-paper-2 Q9 (PDF p10) | Authored variant; source audit pending | circle-part, circle-match-basic | Three independently marked matches using numbered diagrams; original single-diagram layout and mark scheme still to verify. |
| radius-diameter | Find radius from diameter or vice versa | Numeric | 2017-paper-3 Q11 (PDF p11) | Direct candidate | circle-radius; circle-diameter | Direct inverse radius/diameter. |
| compose-target-tile | Select several tiles which fit together to form a given target shape | Multi-select / arrangement | 2012-test-b Q16 (PDF p17) | Cross-widget review | — | Composition/tangram widget review; target union and multiple valid pieces. |
| partition-shape | Draw internal straight cuts to split a shape into specified component shapes | Drawing, multiple valid answers | 2003-test-b Q10 (PDF p11) \| 2015-test-a Q13 (PDF p15) \| 2019-paper-2 Q21 (PDF p20) | Gap candidate | — | Partition shape by cuts; assess all resulting polygons. |
| tile-compose-square | Select two pieces that fit without overlap to form a square | Multi-select | 2001-test-b Q15 (PDF p13) \| 2008-test-a Q12 (PDF p12) | Cross-widget review | — | Composition/tangram widget review; two-piece square fit. |
| tile-fit-sequence | Arrange pieces in an order so they fit edge-to-edge without gaps | Ordering | 2009-test-b Q6 (PDF p7) | Cross-widget review | — | Composition/tangram widget review; interlocking sequence. |
| complete-kite | Complete a kite from two given sides on a square grid | Drawing | 2011-test-b Q23 (PDF p22) | Partial | build-kite-diagonals | Given adjacent sides on grid, not diagonals. |
| complete-rectangle | Complete a rectangle from two given sides | Drawing | 2001-test-a Q6 (PDF p7) | Partial | build-rectangle | Two fixed adjacent sides rather than one baseline. |
| complete-symmetric-shape | Add a fixed number of lines to complete a shape with reflection symmetry | Drawing, multiple valid answers | 2005-test-a Q13 (PDF p11) | Gap candidate | — | Complete symmetric shape with fixed number of added segments. |
| construct-other-triangle | Reproduce full-size right triangle from sketch, given angle and baseline | Drawing | 2019-paper-2 Q13 (PDF p14) | Direct candidate | build-right; build-asa | Right triangle from baseline and angle/length; inspect exact starter layout. |
| construct-quadrilateral-given | Complete a full-size quadrilateral from a sketch, side lengths, angle and given sides | Drawing, ruler/protractor | 2011-test-a Q24 (PDF p22) | Partial | build-parallelogram; build-rectangle; build-rhombus | General quadrilateral with supplied sides/angle and starting segments. |
| construct-quadrilateral-property | Join dots to make a quadrilateral with three acute angles | Drawing, multiple valid answers | 2016-sample-paper-3 Q15 (PDF p16) | Gap candidate | — | Any simple quadrilateral with exactly three acute angles. |
| construct-sas | Reproduce accurately a triangle from two side lengths and included angle | Drawing, ruler/protractor | 2006-test-a Q21 (PDF p20) \| 2014-test-b Q22 (PDF p22) | Direct candidate | shape-build | Two sides and included angle. |
| construct-triangle-property | Draw any triangle on a dot grid satisfying an angle or side condition | Drawing, multiple valid answers | 2002-test-b Q4 (PDF p6) | Partial | build-right; build-equilateral; build-sss | Any triangle satisfying property, not fixed dimensions. |
| inscribed-square-points | Join four equally spaced points on a circle to make a square | Drawing, multiple valid answers | 2009-test-b Q13 (PDF p13) | Partial | build-inscribed-square | Select existing equally spaced points; primary variant needed. |
| measure-and-extend | Measure/select lines totalling a given length and draw a line longer by a stated amount | Instrument + drawing | 2013-test-b Q6 (PDF p8) | Gap candidate | — | Measure multiple segments and draw required extension. |
| parallel-perpendicular-draw | Join vertices or grid dots to create a segment parallel or perpendicular to a given line | Drawing | 2008-test-b Q21 (PDF p21) \| 2010-test-a Q19 (PDF p16) \| 2016-sample-paper-2 Q13 (PDF p14) | Partial | build-perpendicular; build-parallel-through-point | Given dot/vertex constraints; primary parallel construction. |
| polygon-inscribed-triangle | Join prescribed polygon vertices to make a triangle of specified class | Drawing | 2004-test-b Q12 (PDF p12) | Gap candidate | — | Select polygon vertices forming specified triangle class. |
| circle-packing-diameter | Infer diameter of smaller circles packed alongside larger circles in a rectangle | Numeric + working | 2006-test-b Q25 (PDF p21) | Gap candidate | — | Packed circles infer unknown diameter from row lengths. |
| isosceles-perimeter-ambiguous | Find all possible side-length pairs of an isosceles triangle with one known side and perimeter | Numeric set / multipart | 2003-test-a Q20 (PDF p16) | Gap candidate | — | Enumerate both feasible isosceles perimeter solutions. |
| isosceles-side-ratio | Find sides of an isosceles triangle using perimeter and side ratio | Numeric + working | 2001-test-a Q21 (PDF p16) | Gap candidate | — | Equal side and base ratio with perimeter and triangle inequality. |
| linear-gap | Deduce repeated gaps or overhangs from total length and component dimensions | Numeric + working | 2003-test-b Q18 (PDF p15) \| 2005-test-a Q24 (PDF p20) \| 2014-test-b Q19 (PDF p19) | Gap candidate | — | Repeated equal gaps and overhangs. |
| segment-ratio | Find or compare collinear segment lengths from total and ratio; explain incorrect claim | Numeric / explanation | 2002-test-b Q21 (PDF p18) \| 2019-paper-3 Q23 (PDF p21) | Partial | build-thirds; build-golden-section | Numeric ratio reasoning on collinear segments. |
| square-arrangement-length | Infer missing square side from combined overall width and height of a square arrangement | Numeric + working | 2009-test-a Q24 (PDF p22) | Gap candidate | — | Square arrangement with linear length constraints. |
| strip-composite-length | Find total length of a compound shape assembled from equal subdivisions of strips | Numeric + working | 2011-test-a Q25 (PDF p23) | Gap candidate | — | Equal-subdivision strip composite length. |
| tiled-dimensions | Calculate overall dimensions or missing lengths from arrangements of identical or different rectangles | Numeric multipart | 2000-test-a Q16 (PDF p15) \| 2004-test-b Q22 (PDF p18) \| 2007-test-b Q23 (PDF p20) \| 2010-test-a Q13 (PDF p12) \| 2017-paper-3 Q22 (PDF p21) | Gap candidate | — | Tiled rectangle dimensions; multipart constraints. |
| measure-angle | Measure a marked angle with an angle measurer | Instrument + numeric | 2004-test-b Q18 (PDF p16) \| 2023-paper-2 Q14 (PDF p13) | Direct candidate | measure; reflex | Independent protractor measurement. |
| measure-length | Measure a specified segment, diagonal, side or straight edge | Instrument + numeric | 2004-test-a Q4 (PDF p6) \| 2007-test-b Q4 (PDF p5) \| 2012-test-b Q2 (PDF p4) \| 2018-paper-2 Q3 (PDF p6) | Partial | geoboard:find-length | Calibrated ruler measurement on arbitrary specified segments. |
| measure-perimeter-angle | Measure lengths around a polygon to find perimeter and measure marked angle | Instrument + numeric multipart | 2024-paper-3 Q10 (PDF p12) | Gap candidate | — | One polygon: measured perimeter plus marked angle. |
| measure-side-angle | Measure a selected extreme side and selected extreme angle or two specified lengths/angles | Instrument + numeric multipart | 2001-test-a Q17 (PDF p13) \| 2005-test-a Q17 (PDF p15) \| 2015-test-a Q12 (PDF p14) \| 2016-sample-paper-2 Q9 (PDF p11) | Gap candidate | — | Multiple physical side/angle measurements with named targets. |
| curved-perimeter | Deduce new perimeter from repeated identical curved pieces | Numeric + working | 2014-test-a Q15 (PDF p17) | Gap candidate | — | Congruent curved pieces, proportional perimeter. |
| cut-square-perimeter | Infer perimeter of a rectangle formed by halving a square with given perimeter | Numeric + working | 2008-test-b Q24 (PDF p23) | Partial | linked-rectangle-perimeter | Half a square to form rectangle, infer perimeter. |
| joined-perimeter | Calculate outside perimeter of joined tiles, squares or triangles | Numeric + working | 2000-test-a Q19 (PDF p17) \| 2001-test-b Q20 (PDF p16) \| 2004-test-a Q15 (PDF p13) \| 2006-test-a Q19 (PDF p18) \| 2013-test-a Q23 (PDF p20) | Partial | linked-joined-squares | Broader joined tile/triangle arrangements and shared edges. |
| nested-perimeter | Use perimeter of an inscribed shape to infer perimeter of the enclosing shape | Numeric + working | 2004-test-a Q25 (PDF p19) | Gap candidate | — | Infer outer perimeter from inscribed shape perimeter. |
| perimeter-expression | Identify equivalent expressions for perimeter of rectangle with unknown side | Multi-select | 2023-paper-3 Q20 (PDF p19) | Cross-widget review | — | Algebra/geometry review: accept equivalent expressions, multi-select. |
| reverse-rectangle-perimeter | Find missing rectangle dimension from perimeter and one side | Numeric + working | 2005-test-b Q24 (PDF p19) \| 2010-test-a Q21 (PDF p17) \| 2026-paper-2 Q11 (PDF p12) | Direct candidate | linked-rectangle-perimeter | Reverse perimeter to missing side. |
| diagonal-identify | Identify quadrilaterals from their diagonals or select shapes whose diagonals are perpendicular | Classification / multi-select | 2003-test-a Q15 (PDF p13) \| 2016-paper-3 Q18 (PDF p20) | Partial | diagonal-equal; diagonal-bisect; diagonal-perpendicular | Choose shapes by diagonal properties, multiple options. |
| parallel-perpendicular-identify | Identify which named line pairs are parallel or perpendicular, including letter shapes | Multi-select | 2012-test-b Q20 (PDF p20) \| 2017-paper-3 Q15 (PDF p15) \| 2024-paper-2 Q21 (PDF p17) | Partial | line-pair; parallel-count | Multiple named line pairs and letter shapes. |
| parallel-side-select | Select shapes with specified number of parallel sides, equal sides or angle properties | Multi-select | 2007-test-a Q17 (PDF p16) \| 2007-test-b Q10 (PDF p10) \| 2009-test-a Q13 (PDF p14) \| 2011-test-b Q14 (PDF p14) \| 2014-test-b Q10 (PDF p11) | Partial | parallel-count; shape-family | Multi-select across several shapes and properties. |
| polygon-classification | Identify polygons by side count or regularity | Matching / multi-select | 2004-test-b Q8 (PDF p8) \| 2005-test-a Q6 (PDF p7) \| 2010-test-a Q8 (PDF p8) \| 2011-test-a Q5 (PDF p6) \| 2012-test-a Q1 (PDF p4) | Partial | side-count; regularity; shape-family | Matching/multi-select polygon categories. |
| property-statements | Evaluate several statements about a specific figure: angle, side, parallelism or symmetry | Multi-select / true-false | 2000-test-b-part-2 Q20 (PDF p7) \| 2006-test-b Q7 (PDF p8) \| 2014-test-a Q14 (PDF p16) | Partial | quad-reasoning; geometry-reasoning | Several assertions about one specific figure. |
| triangle-classify | Classify triangles by side lengths or angle properties, including triangles inside polygons | Multi-select / classification | 2001-test-b Q18 (PDF p14) \| 2002-test-b Q12 (PDF p12) \| 2007-test-b Q14 (PDF p12) \| 2010-test-b Q16 (PDF p17) \| 2012-test-b Q6 (PDF p8) | Partial | triangle-type; triangle-angle-type | Classify multiple triangles, including embedded triangles. |
| diagonal-count-rule | Use a diagram-derived rule to calculate total diagonals of a polygon | Numeric / rule | 2023-paper-3 Q22 (PDF p21) | Partial | polygon-diagonal-count | Current enrichment stage; review primary diagram-derived sequence variant. |
| shape-converse | Evaluate whether the converse of a shape definition is true | Explanation / true-false | 2008-test-a Q7 (PDF p7) | Partial | quad-reasoning; geometry-reasoning | Check exact converse claims and counterexample assessment. |
| sorting-error | Locate misplaced shape or transfer categories between sorting diagrams | Choice / classification | 2008-test-b Q2 (PDF p5) \| 2009-test-b Q9 (PDF p10) | Gap candidate | — | Sorting diagram error based on geometric predicates. |
| triangle-possible | Judge whether combinations of triangle angles or side relationships are possible | True-false / explanation | 2005-test-a Q21 (PDF p18) \| 2007-test-a Q25 (PDF p22) \| 2018-paper-3 Q14 (PDF p16) | Partial | triangle-inequality; geometry-reasoning | Primary angle/side possibility with explanation. |
| map-scale | Determine map length from real distance and given scale | Numeric | 2017-paper-2 Q21 (PDF p21) | Cross-widget review | — | Measures/scale review; map scale with unit conversion. |
| scale-model-dimensions | Find scaled dimensions of a model from real object dimensions | Numeric multipart | 2018-paper-3 Q9 (PDF p11) \| 2019-paper-3 Q12 (PDF p12) | Partial | linked-similar-rectangles | Primary model dimensions, not necessarily rectangles; review Measures. |
| similar-side-ratio | Read ratio of corresponding sides of similar right triangles | Ratio | 2017-paper-2 Q22 (PDF p22) | Partial | similar-side; triangle-comparison | Ratio of corresponding sides, accept equivalent ratio. |
| symmetry-axis-draw | Draw one or all lines of symmetry on shapes or composite patterns | Drawing | 2002-test-b Q5 (PDF p6) \| 2006-test-a Q2 (PDF p4) \| 2011-test-b Q3 (PDF p5) \| 2015-test-a Q4 (PDF p6) \| 2023-paper-2 Q12 (PDF p12) | Gap candidate | — | Assessed drawing of one or all reflection axes (teaching is not assessment). |
| symmetry-axis-test | Judge whether a proposed line is a reflection axis | True-false / multi-select | 2009-test-b Q8 (PDF p9) | Gap candidate | — | Assess proposed axes using full shape reflection. |
| symmetry-identify | Select shapes or composite patterns possessing reflection symmetry | Multi-select | 2000-test-a Q9 (PDF p10) \| 2004-test-a Q7 (PDF p8) \| 2007-test-a Q12 (PDF p12) \| 2010-test-a Q16 (PDF p14) \| 2013-test-a Q10 (PDF p11) | Gap candidate | — | Multiple shapes with reflection symmetry. |
| symmetry-shade | Shade missing grid cells or parts to complete reflective symmetry | Drawing / shade | 2001-test-b Q3 (PDF p4) \| 2003-test-a Q7 (PDF p7) \| 2008-test-b Q13 (PDF p14) \| 2011-test-a Q10 (PDF p10) | Gap candidate | — | Shade grid cells to complete reflection symmetry. |
| congruent-rotate-select | Identify same shape/design after turning among reflected and altered distractors | Choice / multi-select | 2005-test-b Q3 (PDF p5) \| 2007-test-a Q3 (PDF p5) \| 2009-test-a Q3 (PDF p5) \| 2014-test-a Q1 (PDF p4) \| 2015-test-b Q7 (PDF p8) | Partial | triangle-comparison | Orientation-preserving rotated match versus reflections. |
| reflection-curved-guide | Reflect straight-edged concave shaded polygon using mirrored semicircular guide lines | Drawing | 2025-paper-2 Q8 (PDF p10) | Gap candidate | — | Reflect concave polygon using fixed curved guides. |
| reflection-draw | Draw reflected shape(s) across a mirror line without coordinate axes | Drawing | 2000-test-b-part-1 Q6 (PDF p7) \| 2001-test-a Q4 (PDF p6) \| 2002-test-a Q3 (PDF p5) \| 2003-test-a Q3 (PDF p5) \| 2004-test-b Q2 (PDF p4) | Gap candidate | — | Assessed reflection drawing without coordinate axes. |
| reflection-nonsquare-grid | Draw reflection on a hexagonal or triangular grid | Drawing | 2005-test-b Q5 (PDF p7) \| 2010-test-b Q4 (PDF p6) | Gap candidate | — | Reflection on triangular/hexagonal grid. |
| reflection-select | Select the correct reflected design from distractors | Choice | 2003-test-b Q5 (PDF p7) | Gap candidate | — | Select reflected design from rotated and translated distractors. |
| rotation-draw | Draw rotated polygon or complete rotated design about a specified centre or turn | Drawing | 2000-test-b-part-2 Q15 (PDF p4) \| 2005-test-b Q14 (PDF p12) \| 2006-test-a Q16 (PDF p16) \| 2007-test-b Q20 (PDF p17) \| 2008-test-b Q11 (PDF p13) | Gap candidate | — | Assessed rotation about given centre on unnumbered grid. |
| translation-describe | Describe horizontal and vertical displacement between unnumbered-grid copies | Numeric multipart | 2016-paper-3 Q12 (PDF p15) | Gap candidate | — | Describe signed horizontal/vertical displacement without numbered axes. |
| translation-draw | Draw a translated shape using a given start-to-end point displacement on an unnumbered grid | Drawing | 2006-test-b Q24 (PDF p20) \| 2010-test-a Q24 (PDF p19) \| 2016-sample-paper-3 Q8 (PDF p10) | Gap candidate | — | Draw translation on unnumbered grid with prescribed displacement. |
| turn-full-fraction | Convert whole or fractional rotations into degrees | Numeric | 2017-paper-2 Q16 (PDF p16) | Partial | turn; right-turns | Fractional/full turn in degrees, not just right-angle count. |
| turn-regular-polygon | Find final vertex or angle of turn on an equally spaced polygon/direction diagram | Numeric / choice | 2008-test-a Q18 (PDF p16) \| 2022-paper-3 Q15 (PDF p16) | Partial | turn; direction; exterior | Final vertex or turn on equally spaced polygon. |

## Prioritisation

1. Primary multi-step numerical reasoning: rectangle-diagonal angles, right-triangle exterior, triangle in rectangle, vertical-angle quadrilateral, tiled dimensions, nested and joined perimeters, circle fraction and packed-circle reasoning.
2. Open-ended drawing: exact area plus perimeter, equal-area partitions, partial shape completion, triangle/quadrilateral property tasks. Assess all valid solutions, not one fixed sketch.
3. Non-coordinate transformations and symmetry: reflections on varied guides, axes, shaded symmetry, rotation and translation. Coordinate Grid remains separate.
4. Multi-select/matching and combined ruler/protractor tasks; expand the response contract where necessary.
5. For every row, inspect source diagram and mark scheme, verify curriculum stage, implement generated variants and document online, print, marking and alternative-solution evidence.

## Implementation batch 2 — new generated candidates

- `rectangle-diagonal-angles` → `linked-rectangle-diagonal-angles` (Rectangle diagonal: three linked angles, advisory Y6). New authored variants based on the extracted problem structure; original diagram/mark scheme inspection and classroom acceptance remain pending.
- `right-triangle-exterior` → `linked-right-triangle-exterior` (Right triangle: interior and exterior angles, advisory Y6). New authored variants based on the extracted problem structure; original diagram/mark scheme inspection and classroom acceptance remain pending.
- `circle-fraction-angle` → `linked-circle-fraction-angle` (Circle fraction: angles in degrees, advisory Y5). New authored variants based on the extracted problem structure; original diagram/mark scheme inspection and classroom acceptance remain pending.
- `tiles-large-rectangle` → `linked-tiled-rectangle` (Tiled rectangle: dimensions, area and perimeter, advisory Y6). New authored variants based on the extracted problem structure; original diagram/mark scheme inspection and classroom acceptance remain pending.
- `circle-packing-diameter` → `linked-packed-circles` (Packed circles: missing diameter, advisory Y6). New authored variants based on the extracted problem structure; original diagram/mark scheme inspection and classroom acceptance remain pending.
- `isosceles-side-ratio` → `linked-isosceles-perimeter-ratio` (Isosceles triangle: sides from perimeter and ratio, advisory Y6). New authored variants based on the extracted problem structure; original diagram/mark scheme inspection and classroom acceptance remain pending.

## Implementation batch 3 — new generated candidates

- `straight-plus-right` → `linked-straight-right` (Straight line with a right angle, advisory Y5). Authored source-structure variants; source diagram and mark-scheme fidelity and classroom acceptance still pending.
- `vertical-angle-quad` → `linked-vertical-quadrilateral` (Vertically opposite angles and quadrilateral sum, advisory Y6). Authored source-structure variants; source diagram and mark-scheme fidelity and classroom acceptance still pending.
- `linear-gap` → `linked-linear-gaps` (Equal gaps between objects, advisory Y6). Authored source-structure variants; source diagram and mark-scheme fidelity and classroom acceptance still pending.
- `cut-square-perimeter` → `linked-cut-square` (Cut a square in half: new perimeter, advisory Y5). Authored source-structure variants; source diagram and mark-scheme fidelity and classroom acceptance still pending.
- `shaded-square-subtraction` → `linked-nested-squares` (Nested squares: shaded area, advisory Y6). Authored source-structure variants; source diagram and mark-scheme fidelity and classroom acceptance still pending.
- `square-arrangement-length` → `linked-square-arrangement` (Squares in a row: missing side and length, advisory Y6). Authored source-structure variants; source diagram and mark-scheme fidelity and classroom acceptance still pending.
- `isosceles-perimeter-ambiguous` → `linked-isosceles-two-cases` (Isosceles perimeter: two possible triangles, advisory Y6). Authored source-structure variants; source diagram and mark-scheme fidelity and classroom acceptance still pending.

## Implementation batch 4 — new generated candidates

- `triangle-in-rectangle-angles` → `linked-triangle-in-rectangle` (Triangle inside a rectangle: missing angles, advisory Y6). Authored source-structure variants; original diagram and mark-scheme inspection and classroom acceptance still pending.
- `segment-ratio` → `linked-segment-ratio` (Divide a line in a given ratio, advisory Y6). Authored source-structure variants; original diagram and mark-scheme inspection and classroom acceptance still pending.
- `strip-composite-length` → `linked-strip-length` (Joined strips: repeated lengths, advisory Y6). Authored source-structure variants; original diagram and mark-scheme inspection and classroom acceptance still pending.
- `arc-fraction-length` → `linked-arc-fraction-length` (Arc length from a given circumference, advisory Y6). Authored source-structure variants; original diagram and mark-scheme inspection and classroom acceptance still pending.
- `area-difference-two-tiles` → `linked-rectangle-square-difference` (Rectangle and square: difference of areas, advisory Y6). Authored source-structure variants; original diagram and mark-scheme inspection and classroom acceptance still pending.
- `equal-perimeter-different-area` → `linked-equal-perimeter-shapes` (Equal perimeter: triangle and square, advisory Y6). Authored source-structure variants; original diagram and mark-scheme inspection and classroom acceptance still pending.
- `nested-perimeter` → `linked-nested-perimeter` (Inscribed rectangle: enclosing square perimeter, advisory Y6). Authored source-structure variants; original diagram and mark-scheme inspection and classroom acceptance still pending.

## Open-ended polygon construction batch

- `area-perimeter-dual-draw` → `geoboard:build-area-perimeter`: both independent metrics required, arbitrary simple polygon accepted.
- `construct-triangle-property` → `geoboard:build-triangle-property`: right, acute, obtuse, isosceles and scalene alternatives, exact integer-grid predicates.
- `construct-quadrilateral-property` → `geoboard:build-quad-three-acute`: four genuine vertices and exactly three acute angles; alternative shapes accepted.

- `complete-kite` → `geoboard:complete-kite`: fixed adjacent sides; require a convex quadrilateral with two different pairs of equal adjacent lengths, preserve both given edges and accept alternate completions.
- `complete-area-parallelogram` → `geoboard:complete-area-parallelogram`: fixed base, exact area and coincident diagonal midpoints; accept both rectangles and slanted parallelograms when they satisfy the prompt.

These are authored grid variants; source diagram and mark scheme checks and classroom acceptance remain pending. The new variants explicitly ask pupils to join all four corners including the given pegs, and show the fixed edges separately from pupil geometry on screen and in print. The convex non-rhombus kite restriction is an authored question condition, not a claim about the original mark scheme.

## Single-cut partition batch

- `bisect-area-line` → `geoboard:cut-square-halves`: any straight chord between boundary pegs dividing the square into two equal-area pieces, including diagonal, horizontal, vertical and oblique solutions.
- `partition-shape` → `geoboard:cut-triangle-halves`, `geoboard:cut-rectangle-triangles`, `geoboard:cut-rectangle-squares`: one-cut partitions of convex reference shapes, requiring the requested resulting polygon types and/or equal areas. Exact lattice boundary paths yield the resulting polygons; collinear intermediate boundary pegs are not counted as vertices. Both endpoint orders are valid. The pupil view and print retain the reference but omit the solution; teacher diagrams show an example and resulting areas.

These are authored variants, not yet source-diagram or mark-scheme verified. Multi-cut partitions, general concave reference shapes, and cuts with non-lattice endpoints remain outstanding. No coordinate axes are introduced.

## Two-cut partition batch

- `partition-shape` → `geoboard:cut-square-thirds`, `geoboard:cut-rectangle-three-squares`, `geoboard:cut-rectangle-three-rectangles`. Two distinct non-crossing chords produce three actual convex polygons. Reuse exact lattice boundary splitting, verify all three areas and, when required, all right angles and equal side lengths. Cut order and endpoint direction are irrelevant. Accept oblique cuts for equal-area-only questions. The UI stores four pegs as two independent segments; deleting an endpoint removes that segment, undo restores it, and teacher print and export draw independent lines rather than a closed polygon.

The authored instructions explicitly require four distinct original-boundary pegs. Shared endpoints, junctions, intersecting cuts, cuts ending inside a shape and concave references are not part of this batch. Source diagram/mark scheme and physical classroom verification still pending.

## Symmetry and reflection drawing batch

- `symmetry-axis-draw` → `geoboard:symmetry-axis-one`: draw any valid reflection axis across the whole fixed polygon, using two pegs. Accept all valid directions and endpoint spans, not only the example. Square, rectangle, isosceles triangle, kite and concave T-shaped polygon variants. Drawing all axes in a single response remains outstanding.
- `reflection-draw` → `geoboard:reflect-vertical`, `geoboard:reflect-horizontal`, `geoboard:reflect-diagonal`: reflect a fixed polygon across a given dashed line on an unnumbered square lattice, including both diagonal slopes and concave shapes.
- `complete-symmetric-shape` → `geoboard:symmetry-complete-half`: draw the missing polygon half, including corners on the given mirror line. This is an authored half-polygon variant, not yet the original fixed-number-of-added-lines contract.

The reflection calculation uses exact integer numerators. Assessment compares cyclic polygon boundaries, permits either drawing direction and redundant intermediate pegs on straight edges, and rejects wrong positions and connectivity. The fixed guide persists in print/live/save, the pupil output omits the answer, and unnecessary automatic vertex labels are suppressed. Independent checks enumerate all 4,802 ordered endpoint pairs for square/rectangle axes and compare 2,000 generated reflected models with independent axis-specific coordinate formulas. Generated examples and alternate traversal checks also passed.

Remaining: all-axis drawing, proposed-axis judgments, symmetry classification and shading, curved/triangular/hexagonal guide variants, source diagram and mark-scheme review, physical classroom acceptance. Numbered coordinate tasks remain separate.

## All-axis and proposed-axis assessment batch

- `symmetry-axis-draw` → `geoboard:symmetry-axis-all`: draw all distinct reflection axes, in any order, with either endpoint direction and alternative spans across the entire shape. Canonical integer line keys reject duplicates; each line must reflect the entire polygon exactly. The expected count is derived from the four candidate axes of the supported square-bounded templates, not disclosed in pupil instructions or readiness. Square, rectangle, isosceles triangle, kite and concave T-shape variants have respectively 4, 2, 1, 1 and 1 axes.
- `symmetry-axis-test` → `geoboard:symmetry-axis-judge`: one proposed dashed line, Yes/No response, valid and invalid examples selected using the exact reflection predicate. Teacher explanation distinguishes reflection symmetry from merely dividing the area.

Independent line rendering, whole-line deletion, undo, saved state and graphical teacher answers extend the established multi-segment drawing contract. Exhaustively checked 1,500 unordered endpoint pairs across the five smallest-grid reference shapes; all distinct valid axes match the generated counts. Another 500 all-axis and 500 proposed-axis models checked across the five grid sizes. Multi-select proposed-axis questions, zero-axis classification, shaded symmetry, arbitrary guide lattices and original source/mark scheme verification remain outstanding.

## Shaded-grid symmetry batch

- `symmetry-shade` → `geoboard:symmetry-shade-vertical`, `symmetry-shade-horizontal`, `symmetry-shade-diagonal`, `symmetry-shade-partial`. Four authored square-cell families, including both diagonal slopes and partly completed patterns with missing squares on both sides. Reflect doubled cell centres using exact integer geometry; compute missing cells as the reflection closure of the fixed given cells. Accept any selection order; reject missing, extra and duplicate cells. Cells on diagonal mirror lines reflect to themselves. Fixed cells cannot be toggled. Pupil input uses square cells rather than vertices, with tap/keyboard toggling, undo/redo, saved state and a fixed dashed mirror guide. Pupil worksheets retain only given shading; teacher graphics add the missing cells in a contrasting shade.

Validation: 2,000 generated models checked against independent orientation-specific reflection formulas across all five grid sizes; 144,000 single-cell omissions/additions rejected. Partial-pattern generation guarantees missing cells on both sides. Integrated browser and source-diagram/mark-scheme verification remain pending. Triangular/hexagonal/curved guide tasks and multi-select symmetry identification remain outstanding.

## Symmetry identification and multi-select batch

- `symmetry-identify` → `geoboard:symmetry-identify`, `symmetry-identify-one`, `symmetry-identify-none`: select all of six shapes with at least one, exactly one, or no reflection axes. The option bank includes rotated squares, rectangles, rhombi, isosceles triangles/trapezia, kites, concave polygons, scalene triangles, oblique parallelograms and irregular polygons. Each generated task has two or three correct diagrams. Exact axis enumeration tests perpendicular bisectors of pairs of distinct corners using doubled coordinates and verifies the entire reflected boundary, including half-integral axes.
- `symmetry-axis-test` → `geoboard:symmetry-axis-select`: choose every diagram whose proposed dashed line is a true reflection axis, with distractors that include symmetric shapes marked along incorrect lines.

Online selection toggles the whole diagram with tap or keyboard; preserves choice state, undo/redo and teacher reveal. Printable tasks use empty tick boxes, teacher graphics mark every correct choice and display axis counts for classification tasks. No answer count is disclosed to pupils.

Validation: 2,000 generated tasks across all five grid-size settings, all 128,000 possible six-choice subsets checked, and 12,000 individual shape/axis judgments verified independently using orientation-reversing pairwise distance preservation and perpendicular-bisector conditions. Integrated browser QA and original SATs source/mark-scheme verification remain pending. Non-polygon silhouettes and non-square reflection guides remain outstanding.

## Unnumbered-grid translation and rotation batch

- `geoboard:translate-draw`: translate a fixed polygon by stated horizontal and vertical square counts, without coordinate notation.
- `geoboard:translate-describe`: identify the translation from a shaded source to an outlined target. Four distinct descriptions online; written movement description on paper.
- `geoboard:rotate-quarter`: draw a 90-degree clockwise or anticlockwise rotation about the marked cross.
- `geoboard:rotate-half`: draw a 180-degree rotation about the marked cross.
- `geoboard:transform-two-step`: rotate first, then translate, drawing the final outline only.

The separate Transformations category retains the source polygon, uses a high-contrast rotation centre in live/pupil/teacher graphics, and uses exact integer quarter-turn and translation operations in a mathematical y-up convention. Boundary comparison accepts cyclic starts, reversed traversal and redundant collinear pegs. The generator fits the source, intermediate and final polygons and centre inside the actual selected grid. Teacher keys show the correct final outline; pupil drawing cards do not reveal it. Numbered coordinate-axis exercises remain in the coordinate-grid widget.

Validation: 5,000 seeded generated tasks across all five grid sizes, independently checked against explicit rotation formulas and area preservation; 28,000 accepted/rejected drawing checks and 1,000 unique-answer description checks. Browser regressions added; integrated QA pending. Transformation classification, reverse/missing-centre tasks, intermediate drawings, reflection compositions, non-square guides and source/mark-scheme audit remain outstanding.

## Inverse transformations and transformation reasoning batch

- `geoboard:translate-inverse`: recover the original polygon from its translated image by reversing the movement.
- `geoboard:rotate-inverse`: recover the original from a quarter- or half-turn image about a fixed centre.
- `geoboard:rotate-centre-quarter`, `geoboard:rotate-centre-half`: mark the unique centre on an unnumbered grid from two fixed polygons and the specified rotation. A second tap replaces the centre; dragging and undo/redo supported. No answer cross appears on the pupil worksheet.
- `geoboard:rotate-describe`: distinguish 90-degree clockwise, 90-degree anticlockwise and 180-degree rotation about a specified centre.
- `geoboard:transform-identify`: distinguish translation, rotation and reflection of a scalene triangle (unique correspondence, eliminating symmetry-based ambiguity).
- `geoboard:reflect-then-translate`: apply reflection about the given dashed axis and then a stated translation; draw only the final outline.

All tasks preserve the existing unnumbered-grid contract and separate online/paper/teacher responses. The centre checker evaluates the entire transformed boundary, not merely a chosen vertex. Independent validation: 3,500 seeded questions across five grid sizes; 89,000 candidate centres exhaustively assessed, 1,000 independent description/classification checks and 1,500 inverse/composite drawing checks. Integrated browser QA pending. Classification currently uses scalene triangles and centre tasks use lattice-pegged centres. Similarity, enlargement, more complex compositions, non-square guides and source fidelity/mark-scheme verification remain outstanding.

## Congruence, similarity and enlargement batch

- `geoboard:enlarge-draw`, `geoboard:reduce-draw`: construct the image about a marked peg centre using positive integer or reciprocal scale factors (2, 3, 1/2, 1/3, subject to available grid size). Exact rational coordinate arithmetic verifies corresponding distances from the centre and the complete boundary.
- `geoboard:similarity-classify`: distinguish congruent, similar but not congruent, and neither. Rotated rectangle/right-triangle pairs, including reflected variants, are classified by an exact common squared-distance ratio over cyclic or reversed boundary correspondences.
- `geoboard:similarity-scale-factor`, `geoboard:similarity-missing-length`: infer a linear factor from diagrams and find a corresponding unknown side.
- `geoboard:similarity-perimeter`, `geoboard:similarity-area`: distinguish the linear perimeter factor from the squared area factor, including reductions.

The dedicated Similarity category keeps these more advanced tasks separate from rigid transformations. Fixed shaded sources, outlined comparison shapes, high-contrast centres and teacher keys use the same diagram contract. Drawing tasks accept alternate boundary traversal; numeric reasoning uses distinct online choices and written responses on paper. Rectangular metric examples avoid hidden diagonal lengths or Pythagoras. Independent validation: 7,000 seeded questions across five grid sizes, 14,000 drawing checks and 5,000 classification/numerical reasoning checks. Browser QA pending. General similarity proofs, fractional factors other than reciprocals, negative scale factors, missing enlargement centres, source/mark-scheme fidelity and classroom visual acceptance remain outstanding.

## Advanced similarity and signed enlargement batch

- `geoboard:enlarge-fractional`: construct an enlargement or reduction about a marked centre with scale factor 3/2 or 2/3, using exact rational arithmetic.
- `geoboard:enlarge-negative`: construct an image with factor -1 or -2 on the opposite side of the centre (advanced extension).
- `geoboard:enlarge-centre`: identify the unique centre from two shapes and a given signed, integer or fractional factor. A single movable cross, replacement on second tap and undo/redo use the existing centre-marking workflow; the answer cross is absent from pupil paper.
- `geoboard:similarity-factor-from-area`: recover the positive linear factor from the ratio of areas.
- `geoboard:similarity-original-area`, `geoboard:similarity-original-perimeter`: reverse the squared or linear scaling law to recover the original measurement.

The generator selects lattice-compatible polygons and fits both images and centre on all five grid sizes. The checker recomputes the full transformed boundary rather than accepting only one correct point. The numerical tasks preserve the existing online choice and written paper response contracts. Independent validation: 6,000 seeded questions, 89,000 exhaustive centre candidates compared with direct coordinate formulas, 12,000 positive/negative drawing checks and 3,000 inverse numerical reasoning checks. Both signed area and absolute perimeter scaling laws verified. Integrated browser QA pending. General similarity proof, off-lattice centres, arbitrary rational factors, broader source fidelity/mark-scheme verification and classroom visual acceptance remain outstanding.

## Linked reasoning extension

- `hexagon-area-fraction` → `linked-hexagon-fraction`: regular hexagon divided into six equal triangles, count shaded sixths and derive whole/shaded areas. Numeric sixths response avoids dependence on fraction text parsing.
- `curved-perimeter` → `linked-curved-perimeter`: combine two semicircular ends from a given circumference with two straight lengths. Internal diameters are shown dashed and excluded from the perimeter. No calculation using pi required of pupils.
- `joined-perimeter` → `linked-triangle-strip`: count exposed edges of joined equilateral triangles, then calculate perimeter; shared edges excluded.
- `tiled-dimensions` → `linked-mixed-tile-dimensions`: identical rectangles in perpendicular orientations, derive short side, total height and area.
- Additional `linked-parallel-triangle`: alternate interior angles and straight-line sum in a triangle between parallel lines.

Each uses the shared ordered-parts assessment, mathematical model and pupil/teacher graphics. Independent model checks verified 5,000 generated tasks; full geometry inventory regression executed with 155 families and 11,160 seeded samples. Browser/print rendering, original SATs source/mark-scheme verification, and physical classroom acceptance remain outstanding.

## Multi-select shape properties batch

- `geoboard:property-parallel-one`, `property-parallel-two`: select quadrilaterals with exactly one or exactly two pairs of parallel sides; other polygons are distractors. The exact wording avoids ambiguity over inclusive trapezium definitions.
- `geoboard:property-right-angle`, `property-equal-sides`: select all shapes containing a right angle or having every side the same length. Mixed convex and concave polygons and rotated/reflected examples. Integer cross products, adjacent dot products and squared lengths determine the answer, independently of diagram orientation.

Four additional Geoboard publication families (63 total). Pupil diagrams omit selection marks and property captions; teacher graphics show all correct selections and a property-specific explanation under each diagram. Existing tap/keyboard selection, undo, redo and saved state are reused. Browser regression includes independent angle/length predicates, all 64 response subsets per representative task, paper/teacher rendering and live interaction for each family. CI and original source diagram/mark-scheme verification pending. These are authored variants, not claims of exact source reproduction.

## Circle terminology matching batch

- `circle-match-basic`: primary/Y6 match radius, diameter and circumference to three randomly numbered and rotated circle diagrams.
- `circle-match-lines`: KS3 opt-in match chord, tangent and arc. A chord is explicitly non-diametric and a tangent is perpendicular to the radius at the contact point.
- `circle-match-regions`: KS3 opt-in distinguish sector, segment and annulus by the shaded region.

Each term has its own numeric matching field. Pupils enter the diagram number once per term; the three-part assessment rejects a wrong or duplicate match. All diagrams have equal radii, external number labels, and no answer text until the teacher key. The source SATs layout is not reproduced verbatim: this is an authored three-diagram alternative to matching labels on the same diagram. Browser regressions check exact radius, diameter, chord and tangent geometry, three response fields, answer separation and ordered-parts marking; generator tests cover valid permutations. CI and source/mark-scheme/physical print verification are outstanding.

## Calibrated multi-instrument measurements and dimension clarity

- `measure-side-angle`, `measure-longest-largest`, `measure-quad-features`: pupils use virtual physical rulers and protractors without automatic measurement readouts. The figures retain 40 model units per centimetre under rotations. The print cards have a fixed physical scale and a 5 cm calibration reference. Lengths are rounded to the nearest millimetre with a 1 mm marking tolerance; angles to the nearest degree with a 1 degree tolerance. Each measurement has its own answer field. Physical printer output remains to be checked at 100% scaling.
- `linked-mixed-tile-dimensions`, `linked-tiled-rectangle`: dimension guides identify the actual endpoints of each measured segment, rather than floating nearby. Identical rotated tiles share the same styling; wording distinguishes a single tile from the whole rectangle and explicitly states that all tiles have the same dimensions even when rotated. This is the first targeted pass of the dimension-guide visual audit, not certification of all geometry figures.

Generation and browser regressions cover independent measurements, tolerance limits, true-size paper metadata, dimension endpoints and consistent tile styling. CI and physical classroom/print verification pending.

### Line relationship investigation

`line-pair` now explicitly asks pupils to check the relationship with a protractor or set square. Rotated parallel, perpendicular and neither examples include near-right-angle distractors. The online question provides movable physical instruments with snapping to the actual line geometry, no automatic numeric readout or right-angle mark before reveal, and extra instrument space. Teacher graphics show the relationship and acute/right intersection angle where applicable; printed pupils use their own instruments. Browser checks cover instrument placement and no answer leakage. CI and classroom acceptance pending.

### Extended dimension-guide audit

Explicit endpoint extension and dimension lines added to ten further linked challenge families: segment ratio, strip length, curved perimeter, rectangle/square area difference, equal-perimeter shapes, linear gaps, square arrangement, similar rectangles, joined squares and rectangular frames. Identical equilateral triangles now use consistent styling. Short dimensions use a separate continuous dimension line where inline labels cannot fit. Browser regressions require distinct finite measured endpoints and valid guide paths in pupil and teacher diagrams. The publication audit now explicitly checks both boundaries of the measurement tolerance and rejects answers outside it. Visual clearance of every parameter variant and physical printer output remain unverified.

### Remaining linked-geometry dimension guides

All dimension calls within the linked-geometry renderer now request an explicit guide, including the common side-dimension helper, diagonal lengths, inner square dimensions, radii and the two isosceles cases. Dimension labels carry their measured endpoint pair; the diagram frame includes guide vertices and label extents on screen and paper. The browser audit iterates all linked challenge IDs with two seeded variants and checks label-to-guide correspondence and containment for both pupil and teacher output. This is a structural audit, not proof that all labels fit or every generated diagram is visually clear. CI, physical print and classroom verification remain pending.

## Concave and mixed-polygon partition batch

- `geoboard:cut-concave-rectangles`: split a randomly rotated/reflected L-shape into two rectangles, with either valid cut accepted. A square counts as a rectangle; equal areas are not required.
- `geoboard:cut-concave-halves`: split an L-shape into two equal-area parts using a straight interior chord.
- `geoboard:cut-triangle-quadrilateral`: split a triangle into one triangle and one quadrilateral; accepts any valid lattice cut between the appropriate boundary points.

The shared partition engine now rejects proper boundary crossings, grazing a third boundary vertex, boundary-overlapping chords and exterior chords before computing actual polygon areas and side counts. Existing single/two-cut tasks reuse the stricter predicate. Browser checks cover alternative solutions, invalid chords, reflection, reversed endpoints, generation at all supported grid sizes, live interaction, save/restore and printable answer examples. Total Geoboard families: 66. This batch still requires boundary lattice pegs and one straight cut; general multi-cut junctions, non-lattice endpoints and source/mark-scheme verification remain outstanding. CI pending.

## Crossing and shared-boundary partition batch

- `geoboard:cut-square-quarters`: two crossing straight cuts create four equal-area pieces; diagonal, perpendicular and appropriately oblique solutions accepted.
- `geoboard:cut-rectangle-four-triangles`: two crossing cuts create four equal-area triangles, not merely four equal-area pieces.
- `geoboard:cut-triangle-thirds`: two chords share a boundary endpoint and create three equal-area triangles. The live pupil may tap an existing endpoint again while adding the second cut; keyboard activation is also supported.

The convex reference polygon is clipped by the two complete interior chords, preserving non-lattice intersection coordinates without snapping. The checker verifies chord validity, endpoint uniqueness or sharing as required, piece count, area conservation, equal areas and the requested polygon type. Existing separate non-crossing tasks retain their original rules. Browser tests exercise multiple alternative solutions, invalid cuts, all supported grid sizes, reflected and reversed solutions, live repeated-endpoint drawing, save/restore and printable teacher diagrams. Geoboard inventory: 69 families. Arbitrary internal T-junctions and non-lattice cut endpoints remain outside this batch. CI, source fidelity and classroom verification pending.

## Internal junction partition batch

- `geoboard:cut-junction-thirds`: two cuts meeting at an internal peg divide a rectangle into three equal areas.
- `geoboard:cut-junction-squares`: a square is split into exactly two squares and one nonsquare rectangle.
- `geoboard:cut-junction-mixed`: a rectangle is split into one triangle and two quadrilaterals.

Assessment identifies a complete interior boundary-to-boundary chord and a second boundary-to-chord segment. The junction must be strictly inside the reference, not at either end of the first cut. The checker computes three actual polygons, verifies area conservation and the requested areas or shape properties, and accepts either cut order, endpoint direction and valid orientations. It rejects disconnected, crossing, overlapping and unequal or wrong-shape solutions. Generators vary scale, position, rotation and reflection. Existing separate-cut, crossing-cut and shared-boundary families are unaffected. Browser QA includes all grid sizes, live drawing, persistence and printed examples. Geoboard inventory: 72 families. CI pending; arbitrary numbers of cuts, multiple internal junctions and non-lattice endpoints remain unsupported. Source mark-scheme and physical classroom checks remain outstanding.

## Three-cut partition batch

- `geoboard:cut-three-four-squares`: three cuts divide a 4:1 rectangle into four equal squares.
- `geoboard:cut-three-square-quarters`: three cuts divide a square into four equal squares, permitting shared interior endpoints.
- `geoboard:cut-three-triangle-quarters`: three cuts produce four equal-area triangles, including shared-vertex fans.

The checker searches the possible cut orders, splitting a single actual lattice polygon at each step; accepts shared endpoints and internal junctions, requires four pieces with equal areas and the specified shape properties, and rejects overlapping, crossing and disconnected segments. Existing one- and two-cut rules are unchanged. Live input accepts repeated endpoints, and publication tests require all three cuts in the teacher key without leaking them to the pupil. Geoboard inventory: 75 families. CI pending. Arbitrarily many cuts, simultaneous crossings within a piece, cyclic networks that cannot be obtained by successive chord splits and non-lattice cut endpoints are not supported by this batch. Source fidelity, physical print and classroom acceptance remain outstanding.

## Flexible sequential partitions: four-cut batch

- `geoboard:cut-four-four-squares-rectangle`: four squares plus one nonsquare rectangle.
- `geoboard:cut-four-two-triangles`: two triangles plus three rectangles, explicitly allowing squares as rectangles.
- `geoboard:cut-four-three-squares`: exactly three squares plus two nonsquare rectangles.

The previous three-cut engine now uses the required number of cuts and validates the resulting five polygons for four-cut tasks. All generators fit the smallest supported grid and vary position, orientation and scale where space permits. Assessment accepts valid cut permutations, shared endpoints, multiple internal junctions and alternate solutions, including the midpoint construction of four equal triangles in the existing three-cut task. It rejects degenerate, duplicate, dangling and crossing cuts that cannot split a current piece. Browser tests cover generated examples, wrong shape classifications, reversed cut order, live repeated endpoints, undo/delete/restore and all four teacher-key lines. Geoboard inventory: 78 families. CI pending; arbitrary cut counts and general simultaneous crossing networks remain outside this batch. The SATs source crosswalk and physical classroom acceptance are still incomplete.

## Diagonal and triangle multi-select reasoning batch

- `diagonal-identify` → `geoboard:property-diagonal-equal`, `property-diagonal-perpendicular`, `property-diagonal-bisect`. Six convex quadrilateral diagrams, both diagonals dashed; choose every diagram with equal diagonal lengths, perpendicular diagonals, or diagonals that bisect each other. Exact squared lengths, dot products and doubled midpoint coordinates determine the answers.
- `triangle-classify` → `geoboard:property-triangle-acute`, `property-triangle-right`, `property-triangle-obtuse`. Six triangles, varied orientations and reflections; choose all triangles of the specified angle class. Exact integer dot products determine each classification.

All six families reuse the existing interactive selection and printable tick-box contract, with property explanations only on the teacher key. Tests independently compute diagonal lengths, directions and midpoints, classify triangles by the largest squared side, exercise all 64 response subsets per representative task and require the correct pupil/teacher graphics. Geoboard inventory: 84 families. CI pending. These are authored candidates rather than verified reproductions of the SATs questions. Original source diagrams, mark schemes, triangle-side classification variants, and physical classroom acceptance remain outstanding.

## Side-length and polygon multi-select batch

- `triangle-classify` → `geoboard:property-triangle-isosceles` (exactly two equal sides), `property-triangle-scalene` (three distinct lengths). Exact integer squared lengths classify varied rotations/reflections. An equilateral triangle cannot be represented exactly by three integer square-grid pegs, so equilateral multi-select is deliberately deferred to a non-lattice diagram family.
- `polygon-classification` → `geoboard:property-polygon-four`, `property-polygon-five`, `property-polygon-six`: count sides of varied simple polygons, including concave distractors. `property-polygon-concave`: identify an inward corner using exact turn signs, with independent convex-hull area comparison in tests.

The six additions retain the existing direct selection, save/restore, print and teacher explanation contract. The publication audit generates all families in independent batches of 40, respecting the existing 80-item document limit. Geoboard inventory: 90 families. Automated checks pending; source fidelity and physical classroom acceptance remain open. Regular polygons and equilateral classification on non-lattice diagrams, equal-area comparisons and multi-statement reasoning remain separate work.

## Area and perimeter comparison batch

- `equal-area-match` → `geoboard:property-metric-area`: select every shape matching a given area in square units.
- `area-perimeter-compare` → `geoboard:property-metric-perimeter`, `property-metric-both`, `property-metric-area-not-perimeter`, `property-metric-perimeter-not-area`: compare one measurement, both measurements, or the same value of one measurement with a different value of the other.

All six option diagrams use identically scaled 4-by-4 unit grids with clear shaded interiors, visible cell lines and distinct outlines. A canonicalized bank of 31 noncongruent rectangles and rectilinear concave shapes avoids rotated/reflected duplicate choices. Each question has two or three correct answers and includes near-miss distractors where available. Marking computes exact polygon area and axis-aligned perimeter; teacher graphics state both measurements. The existing live selection, undo/redo, persistence, publication and teacher-key workflows are retained. Independently verified 1,000 seeded generated questions against occupied-cell and exposed-edge counting, covering 6,000 diagrams and all five families. Browser regressions extend independent checks to every seeded comparison and all selection subsets. Geoboard inventory: 95 families. CI pending; exact original source layouts, fractional-grid area variants and physical classroom acceptance remain outstanding.

## Single-figure multi-statement reasoning batch

- `property-statements` → `geoboard:property-statements-triangle`, `property-statements-quadrilateral`, `property-statements-metric`. Each presents one figure alongside six statements, with two or three true statements. Triangle reasoning combines angle class, side length relationships, reflection symmetry and interior angle sum. Convex quadrilateral reasoning combines parallel sides, right angles, equal sides, diagonal properties, symmetry and angle sum. Rectilinear unit-grid figures combine area, perimeter, side count, concavity and symmetry.
- Selection truth is recalculated from the actual figure and statement identifier, rather than trusting a stored answer flag. Online interaction uses six accessible checkboxes with undo/redo and persistence. Pupil paper shows the fixed figure and unchecked statements; teacher output marks correct statements and labels each true/false. Quadrilateral diagonals and unit-grid lines are visible where relevant.
- Regression checks independently compute angles, lengths, reverse-cyclic reflection correspondences, diagonal properties, cell counts, exposed-edge counts and convex-hull area. The full generated family sweep tests all 64 selection subsets per example. Geoboard inventory: 98 families. CI pending. This is a selected-response reasoning format, not free-text proof or explanation marking; source layout, mark-scheme fidelity and physical visual acceptance remain outstanding.

## Counterexample selection batch

- `shape-converse` → `geoboard:property-counterexample-parallel`, `property-counterexample-equal-diagonal`, `property-counterexample-perpendicular`. Pupils identify every example satisfying the premise but violating the claimed conclusion: two pairs of parallel sides do not imply four right angles; equal diagonals do not imply a square; perpendicular diagonals do not imply all sides equal.
- The six-choice bank uses convex quadrilaterals with randomized orientations, including examples where the premise is false (not counterexamples), examples satisfying both conditions, and two or three valid counterexamples. Teacher captions distinguish these cases. Diagonal tasks display both diagonals, but not their measurements or angle classification.
- Independent browser tests check both conditions with lengths, edge directions and diagonals, all 64 selection subsets, live interaction and publication. Geoboard inventory: 101 families. This complements, rather than replaces, existing free-drawing counterexample and explanation activities in Angles & Geometry Lab. CI and source-paper fidelity, physical print and classroom acceptance remain pending.
