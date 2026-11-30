<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Colis extends Model {
 protected $fillable=['tracking_number','client_id','livreur_id','recipient_name','recipient_phone','origin_address','destination_address','description','weight','price','status','delivery_notes'];
 public function client(){return $this->belongsTo(User::class,'client_id');}
 public function livreur(){return $this->belongsTo(User::class,'livreur_id');}
 public function history(){return $this->hasMany(HistoriqueStatut::class)->latest();}
}
