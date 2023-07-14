
import { Dialog , Heading , Divider , Content ,Text} from '@adobe/react-spectrum'
import styles from './styles/SkillsDialog.module.css'
import SectionLine from './SectionLine';
import { SKILLS } from '../../utils/constants';
import { useIntl } from 'react-intl';



const SkillsDialog : React.FC<{
                 skills? : any
                                    }> = (props) =>{

    const {formatMessage} = useIntl();

    return (

    <Dialog UNSAFE_className={styles.skillsDialog}>
    <Heading>{formatMessage({id:"alm.social.text.myModSkills" , defaultMessage:"My Mod Skills"})}</Heading>
    <Divider UNSAFE_className={styles.hrColor} />
    <Content>
    {props.skills?.map((entry: any , i :number)=>{
        return (
        <div key={i} className={styles.title}>
        { <SectionLine title={entry.name} type={SKILLS} />}
        </div>)
      })}
    </Content>
    </Dialog>
    );;
};

export default SkillsDialog;