// Each exercise gets its own fresh, in-memory database.
importScripts('sql.js')
self.onmessage=async({data})=>{
 let db
 try{
  const SQL=await self.initSqlJs();db=new SQL.Database()
  db.run("CREATE TABLE books(id INTEGER,title TEXT,price INTEGER); INSERT INTO books VALUES(1,'Mond',12),(2,'Sakura',7),(3,'Wald',9),(4,'Wasser',18); CREATE TABLE users(id INTEGER,city TEXT,email TEXT); INSERT INTO users VALUES(1,'Bonn',NULL),(2,'Kiel','a@example.org'),(3,'Bonn','b@example.org'),(4,'Ulm',NULL); PRAGMA query_only=ON;")
  let q=data.trim().replace(/;$/,'')
  if(q.length>1000||!/^select\s/i.test(q)||q.includes(';'))throw Error('Nutze eine einzelne SELECT-Abfrage.')
  let result=db.exec('SELECT * FROM ('+q+'\n) LIMIT 31')[0]
  postMessage(result||{columns:[],values:[]})
 }catch(e){postMessage({error:e.message})}
 finally{db?.close()}
}
