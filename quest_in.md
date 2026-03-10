function LayoutWithContext(){
  const {loggedIn, user, mode} = useContext(AppContext);
  const myColors = mode == false ? Colors.light.colors : Colors.dark.colors;

  if(loggedIn && user.tailored === undefined){
    return (<View style={{flex: 1, justifyContent: "center", alignItems: "center"}}><Text>Caricamento...</Text></View>);
  }
  else if(loggedIn && user.tailored === 'No'){
    return (<QuestIniz />); //vedi components/QuestIniz.js
  }
  else if(loggedIn){
    return (<MyApp />);
  }
  else{
    return (<LogInForm />);
  }
}

--------------------

