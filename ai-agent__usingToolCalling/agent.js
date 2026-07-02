import { GoogleGenAI} from '@google/genai'
import { GEMINI_API_KEY } from './ENV.js';
import readlineSync from 'readline-sync'



function calculateSum({num1, num2}){
return num1 + num2;

}

async function getCurrentPrice({type}){

 const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${type}&vs_currencies=usd,inr,eur`)
let ans = await response.json();
return ans[type].inr

}

function isPrime({num}){

if(num<2){
    return false;
}

for(let i=2;i<=Math.sqrt(num);i++){
    if(num%i==0){
return false;
    }
}

return true;

}



const calculateSumDeclaration = {
name : "calculateSum",
description : "It returns the sum of the two input numbers",
parameters : {
    type : "object",
    properties : {
        num1 : {
            type : "number",
            description : "Its a first input number example- 10"
        },
        num2 : {
            type : "number", 
            description : "Its a second input number example- 18"
        }
    },
    required : ["num1", "num2"]
} 
}


const isPrimeDeclaration = {
name : "isPrime",
description : "It returns wheather the input number is prime or not",
parameters : {
    type : "object",
    properties : {
        num : {
            type : "number",
            description : "Its a input number which needs to be checked wheather its a prime number or not"
        },
    },
    required : ["num"]
} 
}



const getCurrentPriceDeclaration = {
name : "getCurrentPrice",
description : "It returns the current crypto price of the input currency",
parameters : {
    type : "object",
    properties : {
        type : {
            type : "string",
            description : "Its the input currency type whose current crypto value needs to be returned."
        },
    },
    required : ["type"]
} 
}


const availableTools= {
    calculateSum,
    isPrime,
    getCurrentPrice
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
tools : [
    {
functionDeclarations : [
calculateSumDeclaration,
isPrimeDeclaration,
getCurrentPriceDeclaration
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







