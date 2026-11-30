'use client';

import {useEffect,useRef,useState} from 'react';

export default function DogPhoto({src,alt='',className='',loading='lazy'}){
  const imageRef=useRef(null),[fit,setFit]=useState('cover');
  function chooseFit(image){
    if(!image?.naturalWidth||!image?.naturalHeight)return;
    const difference=Math.abs(image.naturalWidth-image.naturalHeight)/Math.max(image.naturalWidth,image.naturalHeight);
    setFit(difference<=0.08?'contain':'cover');
  }
  useEffect(()=>{
    setFit('cover');
    if(imageRef.current?.complete)chooseFit(imageRef.current);
  },[src]);
  return <img ref={imageRef} src={src} alt={alt} loading={loading} onLoad={event=>chooseFit(event.currentTarget)} className={`${className} photo-fit-${fit}`.trim()}/>;
}
