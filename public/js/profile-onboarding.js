
const continueNextTab = document.getElementById('account-form');

continueNextTab.addEventListener('submit',(e)=>{
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const data = Object.fromEntries(form)
    sendProfile(data);
})

function sendProfile(data){
    console.log(data)
    try {
        const res  = fetch('/profile-onboarding', { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
               
            },
            body : JSON.stringify({
                ...
                 { account: data }
            })
            
        }).then(res =>{
                return res.json()
            })
            .then(data => {
                console.log(data)
                document.getElementById("tab-discipline").click();
            })}
    catch(err){
        console.log(err)
    }
}
    
    