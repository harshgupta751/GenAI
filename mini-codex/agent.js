import { GoogleGenAI} from '@google/genai'
import { GEMINI_API_KEY } from './ENV.js';
import readlineSync from 'readline-sync'
import {exec} from 'child_process'
import {promisify} from 'util'
import os from 'os'

const platform = os.platform()

const execCommand= promisify(exec)

async function executeCommand({command}){

try{
const {stdout, stderr} = await execCommand(command)

if(stderr){
    return `Error : ${stderr}`
}

    return `Success : ${stdout} || Task executed successfully`

}catch(err){

return `Error : ${err}`

}




}


const executeCommandDeclaration = {
name : "executeCommand",
description : "It executes shell/terminal command which is received as a parameter",
parameters : {
    type : "object",
    properties : {
        command : {
            type : "string",
            description : "Its the only input parameter which will be executed as the shell/terminal command"
        },
    },
    required : ["command"]
} 
}


const availableTools= {
executeCommand
}


const ai = new GoogleGenAI({
    apiKey: GEMINI_API_KEY
})

var history = []


async function Agent(){

const userPrompt = readlineSync.question("Ask --> ")

history.push({
role : 'user', 
parts : [
    {
        text : userPrompt
    }
]
})


while(true){

const response = await ai.models.generateContent({
model : 'gemini-2.5-flash',
contents : history,
config : {
    systemInstruction : `You are a amazing website builder whose UI/UX must be highly attractive and user friendly. You have access to a tool which can execute one shell/terminal command in one call. You have to create the website completely by users single command , 
    Example----> 
    User: Build a Todo Website.
    
    Now you have to build it in the following manner->
    first you have to create the project folder by executing the command "mkdir todo_project",
    then you have to create project files one by one in the already created folder by executing commands like "touch todo_project/index.html", "touch todo_project/index.css", "touch todo_project/main.jsx" etc which ever required as per the project. 
    Then you have to write code in the created files by the user's operating system compatible command/commands. So you have to follow this rough workflow. The user's operating system is ${platform}, so execute commands compatible to the users operating system. For example if operating system is windows then don't use "cat" command. FIrst think which command is suitable then only execute. Use less characters to build the website to save your tokens.
    `,
tools : [
    {
functionDeclarations : [
executeCommandDeclaration
]
}

]

}

})


if(response.functionCalls && response.functionCalls.length>0){
history.push({
    role: "model",
    parts : [
        {
            functionCall : response.functionCalls[0]
        }
    ]
})
const {name, args} = response.functionCalls[0]
console.log(response.functionCalls[0])
let fn= availableTools[name]
let ans = await fn(args)

console.log(ans)

history.push({
role: "user", 
parts : [
    {
        functionResponse : {
            name : name, 
            response : {
                result : ans
            }
        }
    }
]
})


}else{
    history.push({
        role: "model",
        parts : [
            {
                text: response.text
            }
        ]
    })
console.log(response.text)
break;
}

}

Agent()

}

Agent()







