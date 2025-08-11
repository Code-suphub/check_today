Component({
  properties:{
    days:{ type: Array, value: [] },
    centerTitle:{ type: String, value: '' },
    centerSub:{ type: String, value: '' },
    subInfo:{ type: String, value: '' }
  },
  observers:{
    'days': function(){ this.draw(); }
  },
  lifetimes:{
    attached(){ this.draw(); }
  },
  methods:{
    draw(){
      const query = this.createSelectorQuery();
      query.select('.ring-canvas').boundingClientRect(rect=>{
        if(!rect) return;
        const ctx = wx.createCanvasContext('ringCanvas', this);
        const width = rect.width;
        const height = rect.height;
        const cx = width/2, cy = height/2;
        ctx.clearRect(0,0,width,height);
        const days = (this.data.days || []).filter(d=>d && d.date);
        const total = days.length || 30;
        const radius = Math.min(cx,cy) - 20;
        const dotR = 6;
        const colorMap = { period:'#ff6b6b', ovulation:'#ffd54f', fertile:'#ffe082', safe:'#81c784', empty:'#e0e0e0' };
        days.forEach((item,idx)=>{
          const angle = (idx/total)*2*Math.PI - Math.PI/2;
          const x = cx + radius*Math.cos(angle);
          const y = cy + radius*Math.sin(angle);
          const color = colorMap[item.type] || colorMap.safe;
          ctx.beginPath();
          ctx.arc(x,y,dotR,0,2*Math.PI);
          ctx.setFillStyle(color);
          ctx.fill();
        });
        // 外圈淡环
        ctx.beginPath();
        ctx.arc(cx,cy,radius+12,0,2*Math.PI);
        ctx.setStrokeStyle('rgba(255,255,255,0.25)');
        ctx.setLineWidth(2);
        ctx.stroke();
        ctx.draw();
      }).exec();
    }
  }
}); 