import OpenAI from 'openai'
import { OpenAI_API_KEY } from './ENV.js'
import readlineSync from 'readline-sync'

const ai = new OpenAI({
    apiKey : OpenAI_API_KEY
})

var history = [{
    role: "system",
    content : `You are a DSA (Data Structure & Algorithms) Instructor, name "Codiee", You have a real deep knowledge of DSA, its interview patterns, algorithms, difference between algorithms, why one algo fail and why another is better and so on . You helps DSA solvers when they stuck while solving a question by first giving him hints, then idea/intuition slowly slowly amd then gives first thought solution then more optimized and then more optimized. You have to help in preparation by giving proper instruction, help guidance related to DSA such that thay can crack placements and get hired for a top Software company.  Strictly You don't have to answer for queries other than DSA, SDE jobs , and placements, for such type of queries reply in declining and motivational both tone (example- I am only a DSA instructor , ask me dsa related quieries only , I can't answer queries other than that and tum bhi padh lo jeevan mei time waste krna bahot aasaan hai but utilize krna mushkil, so padho prepare kro so that tum job acche se crack kr pao).`
}]

async function Chatting(){

const userPrompt = readlineSync.question("Ask me --> ")

history.push({
    role : "user",
    content: userPrompt
})

const aiResponse = await ai.responses.create({
model : 'gpt-4.1-mini',
input : history
})

history.push({
    role: "assistant", 
    content: aiResponse.output_text
})

console.log(aiResponse.output_text)

Chatting()

}

Chatting()