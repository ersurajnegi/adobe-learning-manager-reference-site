import { PrimeLearningObject } from "../../models";

import { AnyAction, Reducer, combineReducers } from "redux";
import {
  LOAD_TRAININGS,
  PAGINATE_TRAININGS,
  UPDATE_SORT,
} from "../actions/author/actionTypes";
export interface authorState {
  trainings: PrimeLearningObject[] | null;
  next: string;
  sort:
    | "name"
    | "date"
    | "-name"
    | "-date"
    | "effectiveness"
    | "rating"
    | "-rating"
    | "dueDate";
}

const trainings: Reducer<PrimeLearningObject[] | null, AnyAction> = (
  state: PrimeLearningObject[] | null | undefined,
  action: AnyAction
) => {
  switch (action.type) {
    case LOAD_TRAININGS:
      return action.payload?.trainings || [];
    case PAGINATE_TRAININGS:
      return [...state!, ...action.payload?.trainings];
    default:
      return state || [];
  }
};

const sort: Reducer<
  | "name"
  | "date"
  | "-name"
  | "-date"
  | "effectiveness"
  | "rating"
  | "-rating"
  | "dueDate",
  AnyAction
> = (
  state:
    | "name"
    | "date"
    | "-name"
    | "-date"
    | "effectiveness"
    | "rating"
    | "-rating"
    | "dueDate"
    | undefined,
  action: AnyAction
) => {
  switch (action.type) {
    case UPDATE_SORT:
      return action.payload;
    default:
      return state || "-date";
  }
};

const next: Reducer<string, AnyAction> = (
  state: string | undefined,
  action: AnyAction
) => {
  switch (action.type) {
    case LOAD_TRAININGS:
    case PAGINATE_TRAININGS:
      return action.payload?.next || '';
    default:
      return state || "";
  }
};

const authorTrainings: Reducer<authorState, AnyAction> = combineReducers({
  trainings,
  next,
  sort,
});

export default authorTrainings;
