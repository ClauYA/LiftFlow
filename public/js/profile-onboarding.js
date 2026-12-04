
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
        const res  = fetch('/profile-onboarding/profile', { 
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
continueNextTabStartingPoint.addEventListener('submit',(e)=>{
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const data = Object.fromEntries(form)
    sendStartingPoint(data);
})

function sendStartingPoint(data){
    console.log(data)
    try {
        const res  = fetch('/profile-onboarding/starting-point', { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
               
            },
            body : JSON.stringify({
                ...
                 { startingPoint: data }
            })
            
        }).then(res =>{
                return res.json()
            })
            .then(data => {
                console.log(data)
                document.getElementById("tab-nutrition").click();
            })}
    catch(err){
        console.log(err)
    }
}    

//Working with the photos
document.querySelectorAll('input[type="file"][data-preview]').forEach(function (input) {
  const img = document.getElementById(input.dataset.preview);

 input.addEventListener('change', function () {
    const file = input.files[0];

    // Free the memory used by the previous preview
    if (img.src) URL.revokeObjectURL(img.src);
     // the user cancelled: hide the preview
    if (!file) {                      
      img.removeAttribute('src');
      img.hidden = true;
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('Please choose an image');
      input.value = '';
      img.hidden = true;
      return;
    }
    // temporary local URL
    img.src = URL.createObjectURL(file); 
    img.hidden = false;
  });
});