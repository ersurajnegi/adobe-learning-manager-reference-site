import React from "react";
import {Dialog, Grid, View , Text} from '@adobe/react-spectrum'
import styles from './styles/ShareToSocial.module.css'
import Share from '@spectrum-icons/workflow/PageShare';
import { useIntl } from "react-intl";
const ShareToSocialContainer = () =>{
    const {formatMessage} = useIntl();
    const clickHandlerLearnMore = () =>{
        const new_window  =window.open("https://helpx.adobe.com/en/captivate-prime/learners/feature-summary/share-to-social.html","_blank");
        new_window?.focus();
    }
    const handleKeyPress=(event :any)=>{
        if(event.code==="Enter"){
            clickHandlerLearnMore();
        }
    }
    
    return (<>
        <div className={styles.title}>
            {formatMessage({id:"alm.social.text.shareToSocial", defaultMessage:"Share to Social"})}
        </div>
        <Dialog UNSAFE_className={styles.shareToSocialContainer} >
            <Grid 
            areas={['left right',
                    'bottom bottom',
                    'footerLeft footerRight'
                                    ]}
            columns={['2fr','3fr']}
            UNSAFE_className={styles.content}>
                <View gridArea='left' >
                    <div
                    draggable
                    tabIndex={0}
                    className={styles.icon}
                    >
                    <Share UNSAFE_className={styles.icon} isHidden />
                    </div>
                </View>
                <View gridArea="right" >
                    <div>{formatMessage({id:"alm.social.text.shareLine1",
                defaultMessage:"1. Make sure your browser's Bookmarks bar is visible"})}</div>
                    <div>{formatMessage({id:"alm.social.text.shareLine2" ,
                     defaultMessage:"2. Click and drag the icon to your bookmarks bar"})}</div>
                </View>
                <View gridArea="bottom">
                <hr />
                {formatMessage({id:"alm.social.text.shareInfo", defaultMessage:"Browse the web, click the icon in your bookmarks bar, and share the content with Adobe Learning Manager Social."})}
                </View>
                <View gridArea="footerLeft" UNSAFE_className={styles.footer}>
                    <div onClick={clickHandlerLearnMore} 
                    tabIndex={0} 
                    onKeyPress={(e)=>{handleKeyPress(e)}}
                    role="link"
                    >
                        {formatMessage({id:"alm.social.text.learnMore", defaultMessage:"LearnMore"})}
                    </div>
                </View>

            </Grid>

        </Dialog>
        </>
   );
}

export default ShareToSocialContainer;