const MAP = {
    "skillLevel": {
        "1" : "beginnerSelected=true",
        "2" : "intermediateSelected=true",
        "3" : "advancedSelected=true"
    },
    "status" :{
        "enrolled" : "enrolledSelected=true",
        "completed" : "completedSelected=true",
        "started" : "notenrolledSelected=true",
        "notenrolled" : "notenrolled=true"
    },
    "loFormat" :{
        "Activity" : "activitySelected=true",
        "Blended": "blendedSelected=true",
        "Self+Paced" : "selfPacedSelected=true",
        "Virtual+Classroom": "virtualClassroomSelected=true" ,
        "Classroom" : "classroomSelected=true"
    },
    "loType" : {
        "course" : "courseSelected=true",
        "learningProgram" : "lpsSelected=true",
        "jobAid" : "jobAidsSelected=true",
        "certification" : "certificationsSelected=true",
    },
    "duration" :{
        "0-1800" : "shortDurationSelected=true",
        "1801-7200" : "mediumDurationSelected=true",
        "7201-3600000" : "longDurationSelected=true",
    }
  
}

export function convertUrlToEmber(){
    var url = new URL(window.location.href); 
    var paramsList = url.search.split("&");
    for (let i = 0; i < paramsList.length; i++) {
        paramsList[i] = decodeURIComponent( decodeURIComponent(paramsList[i]) );
      }
    
    console.log(paramsList);
    return "";
}


