import {useMediaQuery} from '@react-spectrum/utils'
export function useIsMobile() {
    
    return useMediaQuery("(max-width: 700px)" );
}