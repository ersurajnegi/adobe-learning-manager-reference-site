import { AnyAction } from "redux";
import { PrimeLearningObject } from "../../../models/PrimeModels";
import { LOAD_TRAININGS, PAGINATE_TRAININGS, UPDATE_SORT } from "./actionTypes";
export const loadTrainings = (payload: {
  trainings: PrimeLearningObject[];
  next: string;
}): AnyAction => ({
  type: LOAD_TRAININGS,
  payload,
});
export const paginateTrainings = (payload: {
  trainings: PrimeLearningObject[];
  next: string;
}): AnyAction => ({
  type: PAGINATE_TRAININGS,
  payload,
});
export const updateSortOrder = (payload: any): AnyAction => ({
  type: UPDATE_SORT,
  payload,
});
