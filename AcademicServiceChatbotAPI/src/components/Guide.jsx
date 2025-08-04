import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import categoryform from "../assets/categoryform.png";
import categorylist from "../assets/categorylist.png";
import chatbotwidget from "../assets/chatbotwidget.png";
import chattest from "../assets/chattest.png";
import editintent from "../assets/editintent.png";
import editkeyword from "../assets/editkeyword.png";
import intent from "../assets/intent.png";
import intentform from "../assets/intentform.png";
import intentlist from "../assets/intentslist.png";
import keyword from "../assets/keyword.png";
import keywordform from "../assets/keywordform.png";
import login from "../assets/login.png";
import register from "../assets/register.png";
import widget from "../assets/widget.png";
import iframe from "../assets/iframe.png";
import webchat from "../assets/webchat.png";
import test from "../assets/test.png";

function Guide() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const element = document.querySelector(location.hash);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [location]);

  return (
    <div className="flex w-full justify-center">
      <div className="p-10 h-auto overflow-auto flex flex-col content-center max-w-screen-xl w-full">
        <div className="flex items-center text-4xl font-medium mb-5">
          <h1 className="text-[#2438A7]">คู่มือการใช้งาน</h1>
        </div>

        <div>
          <h1 className="mb-5 text-xl mt-5">
            คู่มือการใช้งานเครื่องมือสร้างแชทบอทงานบริการวิชาการ
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-8">
              <img
                className="mb-6 h-96 w-full object-cover"
                width="100%"
                src={login}
                alt="#"
              />
              <p className="h-20">
                เมื่อเข้าสู่เครื่องมือแล้วให้เข้าสู่ระบบด้วย Email และ Password
                หากยังไม่ทำการลงทะเบียนจะต้องเลือกลงทะเบียน
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-8">
              <img
                className="mb-6 h-96 w-full object-cover"
                width="100%"
                src={register}
                alt="#"
              />
              <p className="h-20">
                หากยังไม่ทำการลงทะเบียนจะต้องเลือกลงทะเบียนเพื่อขอรับสิทธิ์ในการเข้าใช้งานเครื่องมือจากผู้ดูแลระบบ
                เมื่อกรอกข้อมูลครบแล้วให้คลิก Register
                และรอผู้ดูแลให้สิทธิ์ในการเข้าใช้งาน
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img
                className="mb-6 w-full object-cover"
                src={intentlist}
                alt="#"
              />
              <p className="h-20">
                เมนูข้อความแชทบอท
                ใช้สำหรับสร้างรายการคำถามเพื่อใช้เป็นข้อความสำหรับให้แชทบอทใช้ตอบกลับผู้ใช้งาน
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img
                className="mb-6 w-full object-cover"
                src={chattest}
                alt="#"
              />
              <p className="h-20">
                เมนูทดสอบแชทบอท
                ใช้สำหรับทดสอบความถูกต้องของคำถามและคำตอบที่ได้ทำการบันทึกไว้แล้วและมีวิธีการติดตั้งแชทบอทเพื่อนำออกไปใช้งาน
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img className="mb-6 w-full object-cover" src={keyword} alt="#" />
              <p className="h-20">
                เมนูคีย์เวิร์ด
                ใช้สำหรับเพิ่มคีย์เวิร์ดที่สำคัญเพื่อนำไปใช้สร้างคำถาม
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img className="mb-6 w-full object-cover" src={keyword} alt="#" />
              <p className="h-20">
                เมนูประวัติ แสดงประวัติการทำรายการต่าง ๆ บนเครื่องมือ
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img className="mb-6 w-full object-cover" src={keyword} alt="#" />
              <p className="h-20">
                เมนูคู่มือการใช้งาน แสดงวิธีการใช้งานเมนูต่าง ๆ บนเครื่องมือ
              </p>
            </div>
          </div>
        </div>
        <div>
          <h1 className="mb-5 text-xl mt-5">เมนูข้อความแชทบอท</h1>
          <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img className="mb-6 w-full object-cover" src={intent} alt="#" />
              <p className="h-20">
                ประกอบไปด้วยหมวดหมู่คำถามที่รวมรายการคำถามที่มีความเกี่ยวข้องไว้และรายการคำถามจะแสดงรายการคำถามทั้งหมดที่ถูกบันทึกไว้
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img
                className="mb-6 w-full object-cover"
                src={categorylist}
                alt="#"
              />
              <p className="h-20">คลิกที่หมวดหมู่จะแสดงคำถามที่ถูกรวบรวมไว้</p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img
                className="mb-6 w-full object-cover"
                src={categoryform}
                alt="#"
              />
              <p className="h-20">
                การเพิ่มหมวดหมู่จะต้องตั้งชื่อของหมวดหมู่และเลือกคำถามที่ต้องการรวบรวมไว้ในหมวดหมู่เดียวกันเสร็จแล้วกดบันทึก
                สามารถลบหมวดหมู่ที่ไม่ต้องการที่หน้านี้คลิกที่ไอคอนรูปถังขยะจะเป็นการลบหมวดหมู่ออกไป
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img className="mb-6 w-full object-cover" src={intent} alt="#" />
              <p className="h-20">
                รายการคำถามจะแสดงรายการคำถามทั้งหมดที่มีการกรอกข้อมูลและบันทึกไว้สามารถลบรายการที่ไม่ต้องการได้ที่ไอคอนรูปถังขยะและแก้ไขข้อมูลได้ที่ไอคอนรูปดินสอ
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img
                className="mb-6 w-full object-cover"
                src={editintent}
                alt="#"
              />
              <p className="h-20">
                หากเลือกแก้ไขข้อมูลจะแสดงฟอร์มที่มีข้อมูลที่เคยบันทึกไว้สามารถแก้ไขและบันทึกเพื่ออัปเดตข้อมูลใหม่
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img
                className="mb-6 w-full object-cover"
                src={intentform}
                alt="#"
              />
              <p className="h-20">
                การสร้างคำถามจะต้องตั้งชื่อหัวข้อ เลือกหมวดหมู่
                กรอกคำถามที่คิดว่าผู้ใช้งานจะถาม
                เลือกคีย์เวิร์ดหากคำถามนั้นมีความเฉพาะเจาะจง
                และกรอกคำตอบที่แชทบอทจะตอบกลับคำถามในหัวข้อนี้เมื่อกรอกทุกอย่างครบแล้วให้ทำการกดบันทึก
              </p>
            </div>
          </div>
        </div>

        <div>
          <h1 className="mb-5 text-xl mt-5">เมนูทดสอบแชทบอท</h1>
          <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img
                className="mb-6 w-full object-cover"
                src={chattest}
                alt="#"
              />
              <p className="h-20">
                ประกอบไปด้วยช่องแชทสำหรับพิมพ์คำถามเพื่อทดสอบการตอบกลับของแชทบอทและสคิปต์สำหรับการติดตั้งแชทบอทบนเว็บไซต์ที่ต้องการ
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img className="mb-6 w-full object-cover" src={test} alt="#" />
              <p className="h-20">
                พิมพ์คำถามที่ต้องการส่งเข้าไปและรอรับการตอบกลับ
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img
                className="mb-6 w-full object-cover"
                src={chattest}
                alt="#"
              />
              <p className="h-20">
                ที่การติดตั้งแชทบอทจะมีแชทบอทให้เลือก 2 แบบคือ Chatbot Widget
                และ Web Chatbot สามารถเลือกติดตั้งได้ตามที่ต้องการ
              </p>
            </div>
          </div>
        </div>

        <div>
          <h1 className="mb-5 text-xl mt-5">เมนูคีย์เวิร์ด</h1>
          <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img className="mb-6 w-full object-cover" src={keyword} alt="#" />
              <p className="h-20">
                ประกอบไปด้วยรายการของคีย์เวิร์ดซึ่งจะแสดงหัวข้อกลุ่มของคีย์เวิร์ดสามารถลบรายการที่ไม่ต้องการได้ที่ไอคอนรูปถังขยะและแก้ไขข้อมูลได้ที่ไอคอนรูปดินสอ
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img
                className="mb-6 w-full object-cover"
                src={editkeyword}
                alt="#"
              />
              <p className="h-20">
                หากเลือกแก้ไขข้อมูลจะแสดงฟอร์มที่มีข้อมูลที่เคยบันทึกไว้สามารถแก้ไขและบันทึกเพื่ออัปเดตข้อมูลใหม่
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img
                className="mb-6 w-full object-cover"
                src={keywordform}
                alt="#"
              />
              <p className="h-20">
                การสร้างคีย์เวิร์ดจะต้องตั้งชื่อกลุ่มของคีย์เวิร์ดว่ามีความเกี่ยวข้องกับอะไรเพิ่มคำเริ่มต้นและเพิ่มคำที่มีความคล้ายกันไว้ที่ฟอร์มด้านล่างเมื่อกรอกทุกอย่างครบแล้วให้ทำการกดบันทึก
              </p>
            </div>
          </div>
        </div>
        <div id="chatbot-widget-guide">
          <h1 className="mb-5 text-xl mt-5">
            คู่มือการนำ Chatbot Widget ไปใช้งาน
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img
                className="mb-6 w-full object-cover"
                src={chatbotwidget}
                alt="#"
              />
              <p className="h-20">
                เมื่อคลิกที่ Chatbot Widget
                จะแสดงหน้าต่างขึ้นมาให้ผู้ใช้งานคัดลอกโค้ดที่ปรากฏอยู่ในช่อง
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img className="mb-6 w-full object-cover" src={widget} alt="#" />
              <p className="h-20">
                ให้นำไปวางไว้ใน HTML ของเว็บไซต์ที่ต้องการใช้งานแชทบอท เช่นใน {'<head>'} หรือ {'<body>'} เพื่อแสดง Chatbot Widget
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img className="mb-6 w-full object-cover" src={widget} alt="#" />
              <p className="h-20">
                หากต้องการเปลี่ยนรูปภาพไอคอนให้ใส่ URL ของภาพใน image-url
                {'<script script src="http://localhost:3000/chatbot-script.js"image-url="your-image-url"><script></script>'} 
              </p>
              <p className="h-20">
                คำแนะนำเพิ่มเติม สามารถแปลงรูปภาพไอคอนเป็น base64
                ก่อนเพื่อความสะดวกในการนำมาใช้งาน
              </p>
            </div>
          </div>
        </div>

        <div id="web-chatbot-guide">
          <h1 className="mb-5 text-xl mt-5">
            คู่มือการนำ Web Chatbot ไปใช้งาน
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img className="mb-6 w-full object-cover" src={webchat} alt="#" />
              <p className="h-20">
                เมื่อคลิกที่ Web Chatbot
                จะแสดงหน้าต่างขึ้นมาให้ผู้ใช้งานคัดลอกโค้ดที่ปรากฏอยู่ในช่อง
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img className="mb-6 w-full object-cover" src={iframe} alt="#" />
              <p className="h-20">
                ให้นำไปวางไว้ใน HTML ของเว็บไซต์ที่ต้องการใช้งานแชทบอท เช่นใน
                {'<head>'} หรือ {'<body>'} เพื่อแสดง Web Chatbot
              </p>
            </div>
            <div className="border h-[35rem] flex flex-col items-center justify-center rounded-xl shadow-sm p-5">
              <img className="mb-6 w-full object-cover" src={iframe} alt="#" />
              <p className="h-20">
                สามารถปรับแต่งเพิ่มเติมได้ตามที่ต้องการ <br />
                {'<iframe>src="http://localhost:3000/chatbox" width="600" height="430" allow="camera; microphone; clipboard-read; clipboard-write;"</iframe>'}
               ในที่นี้เป็น iframe ของตัวช่องแชทที่กำหนดค่าwidth 600 height 430 ซึ่งเป็นขนาดและความสูงผู้ใช้งานสามารถนำไปปรับแต่งใช้งานได้ตามที่ต้องการ
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Guide;
