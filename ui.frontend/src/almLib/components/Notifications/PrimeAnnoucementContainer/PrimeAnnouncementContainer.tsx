import {Content, Heading, Provider, defaultTheme ,Text, Footer, Divider, Flex  } from "@adobe/react-spectrum";
import { Dialog, DialogContainer } from "@react-spectrum/dialog";
import { useEffect, useState } from "react";

import { modifyTimeDDMMYY } from "../../../utils/dateTime";
import { useIntl } from "react-intl";
import {Image} from '@adobe/react-spectrum'
import { useNotifications } from "../../../hooks";
import { PrimeLocalizationContentdata } from "../../../models";
import { ALMLoader } from "../../Common/ALMLoader";

/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
const PrimeAnnouncementContainer= (props:any)=>{
  const {announcements , fetchAnnouncements , isLoading}= useNotifications() as any;

  const { locale } = useIntl();
  const notif = props.notifications
  const ann = notif?.announcement
  const id = notif?.modelIds[0]
  const description = ann.description
  const contentType = ann.contentType
  const contentUrl = ann.contentUrl
  const sentDate = ann.sentDate


  
  const [isOpen, setOpen] = useState(true);
  const clickHandler = ()=>{
    setOpen(false);
    props?.setAnnouncementOpen(false);
    
  }
  const videoHtml = 
                      (contentType==="VIDEO" && 
                      !isLoading && 
                      announcements && 
                      announcements.contentMetaData && 
                      announcements.contentMetaData[0].contentSources ) ?
                      <video width="520" height="340" autoPlay controls>
                        <source src={announcements.contentMetaData[0].contentSources[4].src} /> 
                      </video> : <ALMLoader/>



  useEffect(()=>{
    fetchAnnouncements(id);  
  },[])
  
    return (
      <Provider theme={defaultTheme} >
        <DialogContainer isDismissable  full onDismiss={() => clickHandler()} {...props} >
          {isOpen &&
            <Dialog>
              <Heading>
                {description}
              </Heading>
              <Divider/>
            <Content>
              <Text>
              </Text>
              <Flex justifyContent="center">
              <Image src={contentUrl}  objectFit={true}  />
              { contentType==="VIDEO"&& videoHtml}
              </Flex>
            </Content>
            
              <Footer>
              Sent On {modifyTimeDDMMYY(sentDate, locale)}
                
              </Footer>
            </Dialog>
          }
        </DialogContainer>
      </Provider>
    );

}

export default PrimeAnnouncementContainer;
