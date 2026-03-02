const express = require('express');
const mysql = require('mysql');
const cors = require('cors');


const app=express();
app.use(cors());
app.use(express.json());

app.use('/start',express.static('public'));


const dbConfig=(
  {
    host: process.env.DB_HOST || 'baza-mysql',
    user:'root',
    password:'tajnehaslo',
    database:'planer_db'
  }
);

let db;

function connectWithRetry(){
  console.log('MySQL: Probaa polaczenia...');
  db=mysql.createConnection(dbConfig);



db.connect((err)=>{
  if(err){
    console.error("nie udalo sie nawiazac polaczenia",err.code);
    setTimeout(connectWithRetry, 5000);
    return;
  }
  else{
    console.log('polaczono');
  }

});
  db.on('error', (err) => {
    console.error('MySQL: Zerwano połączenie!', err.code);
    if (err.code === 'PROTOCOL_CONNECTION_LOST') {
      connectWithRetry();
    } else {
      throw err;
    }
  });
}
connectWithRetry();




app.listen(3000,()=>{
  console.log("serwer jest na porcie 3000");
});

app.get('/',(req,res)=>{
  res.send("Eloooo, to jest backend mojego api. Wejdz na /start zeby zobaczyc dane");
})



app.get('/zadania',(req,res)=>{
  const sql = "SELECT * FROM zadania";
  db.query(sql,(err,wyniki)=>{
    if(err){
      console.log("blad bazy",err);
      res.status(500).send("blad bazy danych");
    } else{
      res.json(wyniki);
    }
  });
});


app.post('/zadania',(req,res)=>{
  const trescZadania=req.body.tresc;
  const sql= "INSERT INTO zadania (tresc) VALUES (?)";

  db.query(sql,[trescZadania],(err,wynik)=>{
    if(err){
      console.log("blad dodawania",err);
      res.status(500).json({error:"nie udalo sie dodac"});
    }
    else{
      res.json({success: true, message:"dodano zadanie", id:wynik.insertId});
    }
  })


})

app.delete('/zadania/:id',(req,res)=>{
  const idDoUsuniecia=req.params.id;
  const sql="DELETE FROM zadania WHERE id=?";
  db.query(sql,[idDoUsuniecia],(err,wynik)=>{
    if(err){
      res.status(500).json({message:"nie udalo sie skasowac taska"});
    }
    else if(wynik.affectedRows===0){
      res.json({message: "nie ma takiego id w bazie, usun inny"});
    }
    else{
      res.json({success:true});

    }
  })
})

app.put('/zadania/:id',(req,res)=>{
  const idDoZmiany=req.params.id;
  const nowaTresc=req.body.tresc
  const sql="UPDATE zadania SET tresc=? WHERE id=?";
  db.query(sql, [nowaTresc, idDoZmiany],(err,wynik)=>{
    if(err){
      res.status(500).json({ message: 'nie udalo sie edytowac taska' });
    }
    else if(wynik.affectedRows===0){
      res.json({message: `nie ma takiego id ${idDoZmiany} w bazie`});
    }
    else{
      res.json({success:true, message:`zedytowano pomyslnie taska o id:${idDoZmiany}`});
    }
  });
})


