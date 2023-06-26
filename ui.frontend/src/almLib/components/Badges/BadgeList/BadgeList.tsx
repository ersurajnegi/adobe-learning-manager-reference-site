import styles from "./BadgeList.module.css";
import { BadgeElement } from "../BadgeElement";

const BadgeList = (props: any) => {
  const { badges } = props;

  const getCourseType = (type: string) => {
    if (type === "course") return "Course ";
    else if (type === "learningProgram") return "Learning Path ";
    else if (type === "certification") return "Certification ";
  };

  return (
    <div className={styles.badgelist}>
      <ul className={styles.list}>
        {badges?.map((el: any) => (
          <BadgeElement
            key={el.id}
            id={el.id}
            badge={el.badge}
            dateAchieved={el.dateAchieved}
            courseName={
              el.model.type == "skillLevel"
                ? el.model.skill.name
                : el.model.localizedMetadata[0].name
            }
            courseType={
              el.model.loType ? getCourseType(el.model.loType) : "Skill "
            }
          />
        ))}
        <div className={styles.new}></div>
      </ul>
    </div>
  );
};

export default BadgeList;
