import { EventEmitter } from "node:events";
import { sendEmail } from "../email/email.util.js";

export const emailEvents=new EventEmitter()

emailEvents.on("confirmEmail",async(data)=>{
     try {
         await sendEmail({
        to: data.to,
        subject: data.subject,
        text: `Your OTP ${data.OTP}`,
      })
     } catch (error) {
        console.log("Error sending email",error)
     }
})
emailEvents.on("forgetPassword",async(data)=>{
     try {
         await sendEmail({
        to: data.to,
        subject: data.subject,
        text: `Your OTP ${data.OTP}`,
      })
     } catch (error) {
        console.log("Error sending email",error)
     }
})