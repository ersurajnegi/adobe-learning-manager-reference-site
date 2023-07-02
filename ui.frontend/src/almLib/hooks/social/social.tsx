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
import {useCallback, useEffect, useState } from "react";
import { getALMConfig, getALMUser } from "../../utils/global";
import { QueryParams, RestAdapter } from "../../utils/restAdapter";
import { JsonApiParse } from "../../utils/jsonAPIAdapter";
import { useDispatch } from "react-redux";

import { PrimeUserSkill } from "../../models";


export const useSocial = () =>{
    
    const [isLoading , setIsLoading] = useState(true);
    const [skillsList, setSkillsData] = useState([] as PrimeUserSkill[])  as any;

    const config = getALMConfig();
    const dispatch = useDispatch();
    const getUserId = async () => {
        const userResponse = await getALMUser();
        return userResponse?.user?.id;
        
    };

   
    const fetchSkills = useCallback(async() => {
        
        try{
            if(!isLoading) return;
            console.log("-------- skills api called-------" ,)
            const userId = await getUserId();
            const params: QueryParams = {};
            const response = await RestAdapter.get({
                url: `${config.primeApiURL}/users/${userId}/userSkills`,
                params: params,
              });
            const parsedResponse = JsonApiParse(response);
              
            setSkillsData(parsedResponse.userSkillList || [] as PrimeUserSkill[]);

            setIsLoading(false)
            
        } catch(e){
            console.log(e);
        }
    },[config.primeApiURL, dispatch])  

    const fetchFollowers = useCallback(async() => {
        try{
            if(!isLoading) return;
            console.log("-------- followers api called-------" ,)
            const userId = await getUserId();
            const params: QueryParams = {};
            const response = await RestAdapter.get({
                url: `${config.primeApiURL}/socialProfiles/${userId}/followers`,
                params: params,
              });
            const parsedResponse = JsonApiParse(response);
              console.log(parsedResponse)

            return parsedResponse;
        } catch(e){
            console.log(e);
        }
    } ,[])
    useEffect(()=>{
        fetchSkills()
      } ,[isLoading] );
    return {getUserId , fetchSkills , isLoading , skillsList , setIsLoading , fetchFollowers};
}