---
# Preliminary results are intentionally omitted until publication (Het, 2026-12-13).
title: "Monocular 3D Motion Representation for Parkinson's Disease Motor Analysis"
authors: [T. M. Le, R. Morais, H. Patel, J. Seemiller, C. Wang, Y. Badr]
venue: IEEE Journal of Biomedical and Health Informatics
status: in-preparation
year: 2026
completing: 2026-12
---

Video-based Parkinson's motor analysis depends on preserving movement amplitude, timing and coordination, but 2D trajectories are distorted by viewpoint and monocular 3D estimates are ambiguous in depth. We use synchronized multi-view video only as privileged training supervision. A geometric teacher isolates the participant with Grounding DINO, triangulates confidence-weighted whole-body 2D keypoints, and fits the Momentum Human Rig (MHR) body model, initialized from SAM 3D Body, into pseudo-3D joint trajectories with a reliability weight for every joint. A monocular student, also initialized from SAM 3D Body with its image backbone frozen, learns from those targets through reliability-weighted 3D distillation, image reprojection and an optional task-signal loss. Motion is represented as root-centered 3D joints normalized by one body scale per clip, so changes in amplitude survive. At inference the student needs one RGB video, with no calibrated cameras or per-video optimization.

Evaluation uses participant-grouped splits on TULIP, with external tests on GPJATK (Vicon motion capture), REMAP, TULIP-Bench and HUBU-FIS, against WHAM, GVHMR, pretrained SAM 3D Body and a 2D-only student. The system is meant for offline research measurement, not screening or diagnosis. We're completing the paper in December 2026.
