import styles from "./BadgeList.module.css";
import { BadgeElement } from "../BadgeElement";
import { useIntl } from "react-intl";
import { SKILL_LEVEL } from "../../../utils/constants";

const BadgeList = (props: any) => {
  const { badges } = props;
  const { formatMessage } = useIntl();

  return (
    <div className={styles.badgelist}>
          <ul className={styles.list}>
            {badges?.map((el: any) => (
              <BadgeElement
                key={el.id}
                id={el.id}
                loDetails={el.model.id}
                badge={el.badge}
                dateAchieved={el.dateAchieved}
                courseName={
                  el.model.type === SKILL_LEVEL
                    ? el.model.skill.name
                    : el.model.localizedMetadata[0].name
                }
                courseType={
                  el.model.loType
                    ? formatMessage({ id: `alm.text.${el.model.loType}` })
                    : formatMessage({ id: "alm.text.skill" })
                }
              />
            ))}
            <div className={styles.new}></div>
          </ul>
    </div>
  );
};

export default BadgeList;
