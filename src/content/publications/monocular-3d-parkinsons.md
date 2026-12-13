---
# Preliminary results are intentionally omitted until publication (Het, 2026-12-13).
title: "Monocular 3D Motion Representation for Parkinson's Disease Motor Analysis"
authors: [T. M. Le, R. Morais, H. Patel, J. Seemiller, C. Wang, Y. Badr]
venue: Manuscript in preparation for IEEE Journal of Biomedical and Health Informatics
status: in-preparation
year: 2026
---

Video-based Parkinson's motor analysis depends on preserving movement amplitude, timing and coordination, but 2D trajectories are distorted by viewpoint and monocular 3D estimates are ambiguous in depth. We use synchronized multi-view geometry only as privileged training supervision: a geometric teacher combines confidence-weighted triangulation, a per-joint reliability weight and body-model fitting into pseudo-3D targets, which train a SAM 3D Body student through 3D distillation, image reprojection and a task-signal loss. At inference the student needs one RGB video, with no calibrated cameras or per-video optimization.
