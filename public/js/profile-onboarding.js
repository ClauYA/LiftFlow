
const continueNextTab = document.getElementById('account-form');
const continueNextTabbg = document.getElementById('background-form');
const continueNextTabGoals = document.getElementById('goals-form');
const continueNextTabAvailability = document.getElementById('availability-form');
const continueNextTabStartingPoint = document.getElementById('starting-point-form');



continueNextTab.addEventListener('submit',(e)=>{
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const data = Object.fromEntries(form)
    sendProfile(data);
})

function sendProfile(data){
    console.log(data)
    try {
        const res  = fetch('profile-onboarding/profile', { 
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body : JSON.stringify({
                ...
                 { account: data }
            })
            
        }).then(res =>{
                return res.json()
            })
            .then(data => {
                console.log(data)
                document.getElementById("tab-background").click();
            })}
    catch(err){
        console.log(err)
    }
}
continueNextTabbg.addEventListener('submit',(e)=>{
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const data = Object.fromEntries(form)
    sendBackground(data);
})
function sendBackground(data){
    console.log(data)
    try {
        const res  = fetch('/profile-onboarding/background', { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
               
            },
            body : JSON.stringify({
                ...
                 { background: data }
            })
            
        }).then(res =>{
                return res.json()
            })
            .then(data => {
                console.log(data)
                document.getElementById("tab-goals").click();
            })}
    catch(err){
        console.log(err)
    }
}
continueNextTabGoals.addEventListener('submit',(e)=>{
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const data = Object.fromEntries(form)
    sendGoals(data);
})

function sendGoals(data){
    console.log(data)
    try {
        const res  = fetch('/profile-onboarding/goals', { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
               
            },
            body : JSON.stringify({
                ...
                 { goals: data }
            })
            
        }).then(res =>{
                return res.json()
            })
            .then(data => {
                console.log(data)
                document.getElementById("tab-availability").click();
            })}
    catch(err){
        console.log(err)
    }
}
continueNextTabAvailability.addEventListener('submit',(e)=>{
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const data = Object.fromEntries(form)
    sendAvailability(data);
})

function sendAvailability(data){
    console.log(data)
    try {
        const res  = fetch('/profile-onboarding/availability', { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
               
            },
            body : JSON.stringify({
                ...
                 { availability: data }
            })
            
        }).then(res =>{
                return res.json()
            })
            .then(data => {
                console.log(data)
                document.getElementById("tab-starting-point").click();
            })}
    catch(err){
        console.log(err)
    }
}    
continueNextTabGoals.addEventListener('submit',(e)=>{
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const data = Object.fromEntries(form)
    sendGoals(data);
})

function sendStartingPoint(data){
    console.log(data)
    try {
        const res  = fetch('/profile-onboarding/availability', { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
               
            },
            body : JSON.stringify({
                ...
                 { availability: data }
            })
            
        }).then(res =>{
                return res.json()
            })
            .then(data => {
                console.log(data)
                document.getElementById("tab-starting-point").click();
            })}
    catch(err){
        console.log(err)
    }
}    
    