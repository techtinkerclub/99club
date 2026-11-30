# 2D geometry challenge expansion — 30 November 2026

This extends the G7 family-coverage inventory and issue #369; it is not a replacement for the existing teaching, construction, and drawing roadmap. Keep the primary catalogue default; secondary work is opt-in. All new mathematics is non-trigonometric for pupils. Advanced circle theorems and proof are optional later secondary enrichment, not required early KS3. Do not introduce CAD-style automatic construction shortcuts.

## Construction audit (37 existing assessed families)

| Group | Existing IDs | Improvement |
|---|---|---|
| Triangle (6) | shape-build, build-sss, build-equilateral, build-right, build-asa, build-hypotenuse | Retain distinct givens; avoid over-weighting these in mixed construction sets. Vary size and orientation, not just labels. Add ambiguous/impossible data as reasoning tasks. |
| Triangle centres (4) | build-centroid, build-circumcircle, build-incircle, build-orthocentre | Keep as enrichment; use acute, right and obtuse cases, including centres outside triangles where applicable. |
| Quadrilaterals (5) | build-rectangle, build-square, build-rhombus, build-parallelogram, build-isosceles-trapezium | Priority: rhombus from diagonals, kite from diagonals and axis, trapezium from bases/height/offset, parallelogram from diagonals, square from diagonal, rectangle from diagonal and side. |
| Inscribed polygons (4) | build-inscribed-square, build-inscribed-hexagon, build-inscribed-octagon, build-inscribed-pentagon | Add polygon and compass-pattern investigations; distinguish exact compass constructions from measured approximations. |
| Circles and tangents (7) | build-circle, build-semicircle, build-tangent, build-external-tangents, build-find-circle-centre, build-common-external-tangents, build-common-internal-tangents | Circle through two given points with given radius; circle through three non-collinear points; circle tangent to given line at point and through another point; equal/tangent circle patterns. |
| Lines, angles and ratios (9) | build-midpoint, build-perpendicular, build-bisector, build-thirds, build-angle-bisector, build-golden-section, build-perpendicular-from-point, build-parallel-through-point, build-copy-angle | General segment division, copy segment, 60/30/90/45-degree exact constructions and combinations. Vary positions, side and starting direction. |
| Loci (2) | build-two-distance-locus, build-equidistant-locus | Region within fixed distance, distance from a line, equidistance from two lines, intersected loci and real contexts. Include zero/one/two-solution cases where appropriate. |

Ten construction families are in primary defaults; five of them are triangles (SAS, SSS, equilateral, right legs, ASA). The full inventory is more balanced, but a pupil using primary defaults still sees substantial triangle weighting. Seven construction families are explicitly treated as fixed-givens by the current QA: equilateral, square, midpoint, bisector, thirds, semicircle, golden section. The 6 cm baseline is coupled to lab state, guides, grading and publication; vary it only through a common generated-givens model, not by changing printed text alone.

## Expansion sequence

1. Publication correctness: common label clearance at actual rendered font size, upright readable text, non-overlapping dimension/angle/point labels, consistent marks, real endpoint anchors, not-to-scale disclosure where needed. Capture unresolved placements per family and seed. Avoid cropping; do not silently remove mathematically essential givens. Validate pupil and teacher views and printable pages. Preserve intentionally placed teacher labels.
2. Construction: first diversify quadrilaterals, then exact-angle/ratio tasks, loci and circles, then combined constructions. Separate given data, allowed instruments, guide steps, solution constraints, and illustrative geometry. Require valid alternative solutions, including reflections, unless the instructions specify orientation. Do not grade the user's choice of point name or construction order unless essential. Verify every referenced object exists when needed. Balance mixed construction generation across shape groups, respecting explicit teacher choices.
3. Primary reasoning: repeated/equal segment lengths, missing perimeter and inverse area, composite and cut-out area, equal-area rearrangements, perimeter/area counterexamples, angles around points and on straight lines, linked triangles/quadrilaterals, symmetry, regularity, classifications from properties, scaled diagrams and insufficient information.
4. Early secondary reasoning: parallel-line deductions and converses, polygons (interior/exterior angle sums and unknown number of sides), diagonals and segment ratios, compound shapes including trapezia and circles, circumference and area, units, scale and bearings, congruence and similarity, Pythagoras with missing legs and compound shapes, coordinates and transformations through existing dedicated widgets.
5. Extended secondary without trigonometry: arcs, sectors, semicircle/central/inscribed angles, cyclic quadrilaterals, radius/tangent and alternate segment, similar figures' area ratios, intersecting chords and geometric proof. Explicit prerequisites and separate opt-in; do not imply all are KS3 statutory requirements.
6. Multi-step investigations: two to four meaningful linked parts, not disconnected arithmetic. Examples: reverse perimeter then diagonal area; nested shapes and shaded fractions; equilateral/regular polygons sharing sides; overlapping/adjacent squares and triangles; two intersecting transversals; circle tangent to polygon; Pythagoras then perimeter/area; scale factor then missing length/area; determine whether conditions define a unique figure and justify. Include exact-answer and specified-rounding variants, counterexamples, multiple valid methods and mark schemes.

## Current batch

Four original linked families add rectangle perimeter/diagonal area, rectangular frame, trapezium inverse area, and parallelogram diagonal-angle reasoning. The generated inventory is expected to contain 111 families, 7 multi-part, 37 assessed constructions and 36 guides. Further construction families are not implemented by this batch. Do not claim that the catalogue is fully covered based on family counts alone.

## Reference basis

- England DfE mathematics programmes of study: https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study
- DfE KS3 guidance: https://www.gov.uk/government/publications/teaching-mathematics-at-key-stage-3
- NRICH secondary curriculum mapping and 11–14 short problems: https://nrich.maths.org/ (investigative structures rather than copied questions).
- Corbettmaths topic index: https://corbettmaths.com/contents/
- GeometryLab tools and shapes: https://geometrylab.net/tools/ and https://geometrylab.net/shapes/
- Previous project angles source matrix v0.2 and September source review: existing evidence for composite reasoning, insufficient information, not-to-scale and opt-in secondary topics.

Source review is partial: the historical raw uploads and all earlier links have not been exhaustively reopened in this session. Use original generated examples, not third-party worksheet copies.

## Release gate

Per new family: independent mathematics check across seeds; correct and incorrect pupil response; unique meaningful variants and valid non-unique solutions; capture, save and reload; pupil/teacher answers; worksheet publication and legibility; touch and desktop usability; challenge instructions correspond to visible givens. No new family is released until the relevant CI and manual review pass.
