
import { useSession } from '@/context/ctx';
import { Image } from 'react-native';

function CurrencyLogo(props){
    const {user} = useSession();

    return(
        <Image style={{height: props.dim, width: props.dim}} source={{uri: user.tailored === 'fantasy' ? 'https://cdn-icons-png.flaticon.com/512/8381/8381971.png' : 'https://cdn-icons-png.flaticon.com/512/6889/6889114.png'}} />
    );
}

export default CurrencyLogo;