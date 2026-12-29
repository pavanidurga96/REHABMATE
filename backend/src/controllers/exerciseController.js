import {
  BODY_REGIONS,
  EXERCISE_CATEGORIES,
  EXERCISE_DIFFICULTIES,
  Exercise,
} from "../models/Exercise.js";
import {
  isValidObjectId,
  validateExerciseQuery,
} from "../utils/validation.js";

export async function listExercises(req, res, next) {
  try {
    const { isValid, errors, filters, page, limit } = validateExerciseQuery(
      req.query
    );
    if (!isValid) {
      return res.status(400).json({
        message: "Invalid exercise library query parameters.",
        errors,
      });
    }

    const skip = (page - 1) * limit;

    const [exercises, total] = await Promise.all([
      Exercise.find(filters)
        .sort({ bodyRegion: 1, name: 1 })
        .skip(skip)
        .limit(limit)
        .select(
          "name slug description bodyRegion category difficulty equipment recommendedRepetitions recommendedDuration monitoringSupported monitoringNotes"
        ),
      Exercise.countDocuments(filters),
    ]);

    return res.status(200).json({
      exercises: exercises.map((ex) => ex.toJSON()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      filterOptions: {
        bodyRegions: BODY_REGIONS,
        categories: EXERCISE_CATEGORIES,
        difficulties: EXERCISE_DIFFICULTIES,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getExerciseById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid exercise ID format.",
      });
    }

    const exercise = await Exercise.findOne({ _id: id, isActive: true });
    if (!exercise) {
      return res.status(404).json({
        message: "Exercise not found.",
      });
    }

    return res.status(200).json({
      exercise: exercise.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}
