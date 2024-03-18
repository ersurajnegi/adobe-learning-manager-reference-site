import { PrimeLearningObject } from "../../../models";

const ALMLOCard: React.FC<{
  lo: PrimeLearningObject;
}> = ({ lo }) => {
  return <>hI from ALM LO CARd {lo.datePublished}</>;
};

export default ALMLOCard;
